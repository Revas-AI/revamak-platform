"use client";

import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup, UsageBar, Modal, ModalFooter } from "@/components/ui";
import { poolOffers, poolQuota, type PoolOffer, type PendingQuotaRequest } from "@/lib/mock";

const availabilityTone: Record<string, "healthy" | "neutral" | "alert"> = {
  available: "healthy",
  limited: "neutral",
  waitlist: "alert",
};

const requestStatusTone: Record<string, "healthy" | "neutral" | "alert" | "promoted"> = {
  pending: "promoted",
  approved: "healthy",
  denied: "alert",
};

export function SharedPoolCard() {
  const [quotas, setQuotas] = useState(poolQuota.quotas);
  const [requests, setRequests] = useState<PendingQuotaRequest[]>(poolQuota.requests);

  // Request more modal
  const [showRequestMore, setShowRequestMore] = useState(false);
  const [requestGpu, setRequestGpu] = useState("L40S");
  const [requestRegion, setRequestRegion] = useState("eu-west");
  const [requestAmount, setRequestAmount] = useState("");
  const [requestReason, setRequestReason] = useState("");

  const formatPrice = (micros: number) => `$${(micros / 1_000_000).toFixed(2)}`;

  const handleSubmitRequest = () => {
    const currentQuota = quotas.find(q => q.gpuType === requestGpu && q.region === requestRegion);
    if (parseInt(requestAmount) <= (currentQuota?.maxConcurrentGpus || 0)) {
      return;
    }

    const newRequest: PendingQuotaRequest = {
      requestId: `qr_${Date.now()}`,
      gpuType: requestGpu,
      region: requestRegion,
      maxConcurrentGpus: parseInt(requestAmount),
      status: "pending",
      note: "",
      requestedAt: new Date().toISOString(),
    };
    setRequests([newRequest, ...requests]);
    setShowRequestMore(false);
    setRequestAmount("");
    setRequestReason("");
  };

  const availableGpuTypes = [...new Set(poolOffers.offers.map(o => o.gpuType))];
  const availableRegions = [...new Set(poolOffers.offers.map(o => o.region))];

  return (
    <>
      <Card id="pool">
        <SectionHeader
          title="Shared GPU pool"
          subtitle="Pay per GPU-hour. Each GPU serves only your workspace while you use it, and is wiped after."
        />

        {/* Offers table */}
        <div className="mb-6">
          <p className="text-label-mono text-muted mb-2">AVAILABLE GPUs</p>
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "region", header: "Region" },
                { key: "gpuType", header: "GPU" },
                { key: "hourlyRateMicros", header: "Price/hour", render: (item) => formatPrice(item.hourlyRateMicros) },
                { key: "availability", header: "Availability", render: (item: PoolOffer) => (
                  <Badge tone={availabilityTone[item.availability]}>
                    {item.availability === "waitlist" ? "Coming soon" : item.availability.charAt(0).toUpperCase() + item.availability.slice(1)}
                  </Badge>
                )},
                { key: "serving", header: "Serving", render: (item) => (
                  item.serving ? <Check size={16} className="text-healthy" /> : <span className="text-muted text-body-small">Sweeps only</span>
                )},
              ]}
              data={poolOffers.offers}
              keyField={(item: PoolOffer) => `${item.region}-${item.gpuType}`}
            />
          </div>

          <div className="md:hidden">
            <ListRowGroup>
              {poolOffers.offers.map(offer => (
                <ListRow
                  key={`${offer.region}-${offer.gpuType}`}
                  title={`${offer.gpuType} · ${offer.region}`}
                  meta={`${formatPrice(offer.hourlyRateMicros)}/hr${offer.serving ? "" : " · Sweeps only"}`}
                  trailing={
                    <Badge tone={availabilityTone[offer.availability]}>
                      {offer.availability === "waitlist" ? "Soon" : offer.availability.charAt(0).toUpperCase() + offer.availability.slice(1)}
                    </Badge>
                  }
                />
              ))}
            </ListRowGroup>
          </div>

          <p className="text-body-small text-muted mt-2">
            Prices as of {new Date(poolOffers.pricesAsOf).toLocaleDateString()}.
          </p>
        </div>

        {/* Your quotas */}
        {quotas.length > 0 && (
          <div className="mb-6">
            <p className="text-label-mono text-muted mb-2">YOUR QUOTAS</p>
            <div className="space-y-4">
              {quotas.map(quota => (
                <UsageBar
                  key={`${quota.gpuType}-${quota.region}`}
                  label={`${quota.gpuType} · ${quota.region}`}
                  value={`${quota.inUse} of ${quota.maxConcurrentGpus} in use`}
                  percentage={(quota.inUse / quota.maxConcurrentGpus) * 100}
                />
              ))}
            </div>
          </div>
        )}

        {/* Pending requests */}
        {requests.length > 0 && (
          <div className="mb-6">
            <p className="text-label-mono text-muted mb-2">QUOTA REQUESTS</p>
            <ListRowGroup>
              {requests.map(req => (
                <div key={req.requestId}>
                  <ListRow
                    title={`${req.gpuType} · ${req.region} → ${req.maxConcurrentGpus} GPUs`}
                    meta={formatRelativeTime(req.requestedAt)}
                    trailing={<Badge tone={requestStatusTone[req.status]}>{req.status.charAt(0).toUpperCase() + req.status.slice(1)}</Badge>}
                  />
                  {req.note && (
                    <p className="text-body-small text-muted pl-4 pb-3">{req.note}</p>
                  )}
                </div>
              ))}
            </ListRowGroup>
          </div>
        )}

        <Button variant="primary" icon={Plus} onClick={() => setShowRequestMore(true)}>
          Request more
        </Button>
      </Card>

      {/* Request More Modal */}
      <Modal
        open={showRequestMore}
        onClose={() => setShowRequestMore(false)}
        title="Request quota increase"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Request more GPU capacity. We usually reply within one working day.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-1">GPU type</label>
              <select
                value={requestGpu}
                onChange={(e) => setRequestGpu(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {availableGpuTypes.map(gpu => (
                  <option key={gpu} value={gpu}>{gpu}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Region</label>
              <select
                value={requestRegion}
                onChange={(e) => setRequestRegion(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {availableRegions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Max concurrent GPUs</label>
            <input
              type="number"
              value={requestAmount}
              onChange={(e) => setRequestAmount(e.target.value)}
              placeholder="e.g., 16"
              min={1}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
            {quotas.find(q => q.gpuType === requestGpu && q.region === requestRegion) && (
              <p className="text-body-small text-muted mt-1">
                Current quota: {quotas.find(q => q.gpuType === requestGpu && q.region === requestRegion)?.maxConcurrentGpus}
              </p>
            )}
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Reason</label>
            <textarea
              value={requestReason}
              onChange={(e) => setRequestReason(e.target.value)}
              placeholder="What you'll run and for how long"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
            {requestReason.length > 0 && requestReason.length < 20 && (
              <p className="text-body-small text-ember-text mt-1">
                Please provide at least 20 characters.
              </p>
            )}
          </div>
        </div>

        <ModalFooter onCancel={() => setShowRequestMore(false)}>
          <Button
            variant="primary"
            onClick={handleSubmitRequest}
            disabled={!requestAmount || requestReason.length < 20}
          >
            Submit request
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}
