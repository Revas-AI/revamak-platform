"use client";

import { useState, useEffect } from "react";
import { Plus, Cpu, Server, AlertTriangle, Check, X, Eye, EyeOff, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, Toggle
} from "@/components/ui";
import {
  poolOffers, poolQuota, runpodAccount, runpodGpuTypes, runpodTarget, providerInstances, failureReasonCopy,
  type ProviderInstance, type InstanceState
} from "@/lib/mock";

const instanceStateTone: Record<InstanceState, "healthy" | "neutral" | "alert"> = {
  requested: "neutral",
  creating: "neutral",
  booting: "neutral",
  agent_connected: "neutral",
  ready: "healthy",
  draining: "neutral",
  terminated: "neutral",
  failed: "alert",
};

const instanceStateLabel: Record<InstanceState, string> = {
  requested: "Requested",
  creating: "Creating",
  booting: "Booting",
  agent_connected: "Connecting",
  ready: "Ready",
  draining: "Draining",
  terminated: "Stopped",
  failed: "Failed",
};

const purposeLabel: Record<string, string> = {
  config_run: "Sweep run",
  benchmark: "Benchmark",
  serving: "Serving",
  readiness: "Readiness",
};

export default function ComputeSettingsPage() {
  // Client-side date
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  // Connect RunPod modal
  const [showConnectRunpod, setShowConnectRunpod] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectSuccess, setConnectSuccess] = useState(false);

  // Request quota modal
  const [showRequestQuota, setShowRequestQuota] = useState(false);
  const [quotaGpu, setQuotaGpu] = useState("");
  const [quotaRegion, setQuotaRegion] = useState("");
  const [quotaMax, setQuotaMax] = useState("");
  const [quotaReason, setQuotaReason] = useState("");

  // Add target modal
  const [showAddTarget, setShowAddTarget] = useState(false);

  const formatMoney = (micros: number) => {
    return `$${(micros / 1_000_000).toFixed(2)}`;
  };

  const formatRunningTime = (createdAt: string, endedAt?: string) => {
    if (!now) return "—";
    const start = new Date(createdAt);
    const end = endedAt ? new Date(endedAt) : now;
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${diffMins}m`;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}m`;
  };

  const handleConnectRunpod = async () => {
    setIsConnecting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsConnecting(false);
    setConnectSuccess(true);
    setApiKey(""); // Clear key from state
  };

  const handleRequestQuota = () => {
    console.log("Requesting quota:", { gpu: quotaGpu, region: quotaRegion, max: quotaMax, reason: quotaReason });
    setShowRequestQuota(false);
    setQuotaGpu("");
    setQuotaRegion("");
    setQuotaMax("");
    setQuotaReason("");
  };

  const isConnected = runpodAccount.status === "connected";

  return (
    <AppShell section="SETTINGS" title="Compute">
      <div className="space-y-6">
        {/* GPU Providers Card */}
        <Card>
          <SectionHeader
            title="GPU providers"
            subtitle="Use your own RunPod account. Revamak starts GPUs there when work needs them and shuts them down when it's done."
          />

          {!isConnected ? (
            <div className="p-4 bg-panel rounded-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-sm bg-card flex items-center justify-center">
                  <Cpu size={20} className="text-muted" />
                </div>
                <div>
                  <p className="text-body-strong text-ink">RunPod</p>
                  <p className="text-body-small text-muted">Not connected</p>
                </div>
              </div>
              <Button variant="primary" onClick={() => setShowConnectRunpod(true)}>
                Connect
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-panel rounded-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-sm bg-healthy-tint flex items-center justify-center">
                      <Check size={20} className="text-healthy" />
                    </div>
                    <div>
                      <p className="text-body-strong text-ink">{runpodAccount.displayName}</p>
                      <div className="flex items-center gap-2">
                        <Badge tone="healthy">Connected</Badge>
                        <span className="text-body-small text-muted">
                          Checked {now ? formatRunningTime(runpodAccount.lastCheckedAt) : "—"} ago
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="small">Replace key</Button>
                    <Button variant="secondary" size="small">Disconnect</Button>
                  </div>
                </div>
              </div>

              {/* RunPod Targets */}
              <div className="pt-4 border-t border-line">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-body-strong text-ink">RunPod targets</p>
                  <Button variant="secondary" size="small" icon={Plus} onClick={() => setShowAddTarget(true)}>
                    Add target
                  </Button>
                </div>

                <div className="p-4 bg-panel rounded-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{runpodTarget.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge tone="neutral">RunPod</Badge>
                        <span className="text-body-small text-muted">
                          {runpodTarget.runningInstances} running
                        </span>
                      </div>
                    </div>
                    <Button variant="secondary" size="small">Configure</Button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-line grid grid-cols-2 md:grid-cols-4 gap-4 text-body-small">
                    <div>
                      <span className="text-muted">GPUs: </span>
                      <span className="text-ink">{runpodTarget.placement.gpuTypeIds.join(", ")}</span>
                    </div>
                    <div>
                      <span className="text-muted">Data centers: </span>
                      <span className="text-ink">{runpodTarget.placement.dataCenterIds.join(", ")}</span>
                    </div>
                    <div>
                      <span className="text-muted">Max: </span>
                      <span className="text-ink">{runpodTarget.placement.maxInstances}</span>
                    </div>
                    <div>
                      <span className="text-muted">Idle timeout: </span>
                      <span className="text-ink">{runpodTarget.placement.idleMinutes} min</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instances */}
              <div className="pt-4 border-t border-line">
                <p className="text-body-strong text-ink mb-4">Running instances</p>

                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      {
                        key: "purpose",
                        header: "Purpose",
                        render: (item) => (
                          <span className="text-body text-ink">{purposeLabel[item.purpose]}</span>
                        ),
                      },
                      {
                        key: "gpu",
                        header: "GPU",
                        render: (item) => (
                          <span className="text-body text-ink">{item.gpuTypeId} × {item.gpuCount}</span>
                        ),
                      },
                      {
                        key: "datacenter",
                        header: "Data center",
                        render: (item) => (
                          <span className="text-body text-muted">{item.dataCenterId || "—"}</span>
                        ),
                      },
                      {
                        key: "state",
                        header: "State",
                        render: (item) => (
                          <div>
                            <Badge tone={instanceStateTone[item.state]}>{instanceStateLabel[item.state]}</Badge>
                            {item.state === "failed" && item.failureReason && (
                              <p className="text-body-small text-ember-text mt-1">
                                {failureReasonCopy[item.failureReason] || item.failureReason}
                              </p>
                            )}
                          </div>
                        ),
                      },
                      {
                        key: "time",
                        header: "Running",
                        render: (item) => (
                          <span className="text-body text-muted">
                            {formatRunningTime(item.createdAt, item.endedAt)}
                          </span>
                        ),
                      },
                      {
                        key: "cost",
                        header: "Est. cost",
                        render: (item) => {
                          if (item.hourlyMicros === 0) return <span className="text-muted">—</span>;
                          const hours = (now ? now.getTime() - new Date(item.createdAt).getTime() : 0) / (1000 * 60 * 60);
                          const cost = (item.hourlyMicros * hours);
                          return <span className="text-body text-ink">{formatMoney(cost)}</span>;
                        },
                      },
                    ]}
                    data={providerInstances.filter(i => i.state !== "terminated")}
                    keyField="id"
                  />
                </div>

                <div className="md:hidden space-y-3">
                  {providerInstances.filter(i => i.state !== "terminated").map((instance) => (
                    <div key={instance.id} className="p-3 bg-panel rounded-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-body-strong text-ink">{purposeLabel[instance.purpose]}</span>
                        <Badge tone={instanceStateTone[instance.state]}>{instanceStateLabel[instance.state]}</Badge>
                      </div>
                      <p className="text-body-small text-muted">
                        {instance.gpuTypeId} · {instance.dataCenterId || "—"} · {formatRunningTime(instance.createdAt, instance.endedAt)}
                      </p>
                      {instance.state === "failed" && instance.failureReason && (
                        <p className="text-body-small text-ember-text mt-1">
                          {failureReasonCopy[instance.failureReason] || instance.failureReason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Revamak GPUs Card */}
        <Card>
          <SectionHeader
            title="Revamak GPUs"
            subtitle="Pay per GPU-second. Each GPU runs only your workloads and is shut down when they finish. Runs on RunPod Secure Cloud."
          />

          {/* Offers */}
          <div className="mb-6">
            <p className="text-body-small text-muted mb-3">Available GPUs</p>
            <div className="hidden md:block">
              <DataTable
                columns={[
                  { key: "region", header: "Region", render: (item) => <span className="text-body text-ink">{item.region}</span> },
                  { key: "gpuType", header: "GPU", render: (item) => <span className="text-body text-ink">{item.gpuType}</span> },
                  {
                    key: "price",
                    header: "Price/hour",
                    render: (item) => <span className="text-body text-ink">{formatMoney(item.hourlyRateMicros)}</span>
                  },
                  {
                    key: "availability",
                    header: "Availability",
                    render: (item) => (
                      <Badge tone={item.availability === "available" ? "healthy" : item.availability === "limited" ? "neutral" : "neutral"}>
                        {item.availability === "available" ? "Available" : item.availability === "limited" ? "Limited" : "Waitlist"}
                      </Badge>
                    )
                  },
                  {
                    key: "compliance",
                    header: "Compliance",
                    render: (item) => (
                      <div className="flex gap-1">
                        {item.compliance.map((c: string) => (
                          <Badge key={c} tone="neutral">{c.replace("_", " ")}</Badge>
                        ))}
                      </div>
                    )
                  },
                  {
                    key: "serving",
                    header: "Serving",
                    render: (item) => (
                      item.serving ? <Check size={14} className="text-healthy" /> : <span className="text-body-small text-muted">Sweeps only</span>
                    )
                  },
                ]}
                data={poolOffers.offers}
                keyField="gpuType"
              />
            </div>
            <p className="text-body-small text-muted mt-2">
              Prices as of {new Date(poolOffers.pricesAsOf).toLocaleDateString()}. Price rises are announced 30 days ahead.
            </p>
          </div>

          {/* Quotas */}
          <div className="mb-6 pt-6 border-t border-line">
            <div className="flex items-center justify-between mb-3">
              <p className="text-body-small text-muted">Your quotas</p>
              <Button variant="secondary" size="small" onClick={() => setShowRequestQuota(true)}>
                Request more
              </Button>
            </div>

            <div className="space-y-3">
              {poolQuota.quotas.map((quota, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="text-body text-ink w-40">{quota.gpuType} · {quota.region}</span>
                  <div className="flex-1">
                    <div className="w-full h-2 bg-panel rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          quota.inUse >= quota.maxConcurrentGpus ? "bg-ember" : "bg-healthy"
                        }`}
                        style={{ width: `${(quota.inUse / quota.maxConcurrentGpus) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-body-small text-muted w-24 text-right">
                    {quota.inUse} of {quota.maxConcurrentGpus}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pending requests */}
          {poolQuota.requests.length > 0 && (
            <div className="pt-6 border-t border-line">
              <p className="text-body-small text-muted mb-3">Quota requests</p>
              <div className="space-y-2">
                {poolQuota.requests.map((req) => (
                  <div key={req.requestId} className="p-3 bg-panel rounded-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-body text-ink">
                        {req.gpuType} · {req.region} → {req.maxConcurrentGpus} GPUs
                      </span>
                      <Badge tone={req.status === "approved" ? "healthy" : req.status === "denied" ? "alert" : "neutral"}>
                        {req.status === "pending" ? "Pending review" : req.status === "approved" ? "Approved" : "Denied"}
                      </Badge>
                    </div>
                    {req.note && (
                      <p className="text-body-small text-muted mt-1">{req.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Connect RunPod Modal */}
      <Modal
        open={showConnectRunpod}
        onClose={() => { setShowConnectRunpod(false); setConnectSuccess(false); setApiKey(""); }}
        title="Connect RunPod"
      >
        {!connectSuccess ? (
          <div className="space-y-4">
            <p className="text-body text-muted">
              You'll need a RunPod API key with read and write access to Pods and volumes.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-1">API key</label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                  placeholder="rp_..."
                  className="w-full h-11 px-3 pr-10 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <a
                href="https://www.runpod.io/console/user/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="text-body-small text-ember-text hover:underline inline-flex items-center gap-1 mt-1"
              >
                Where do I find this? <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
              <Check size={24} className="text-white" />
            </div>
            <p className="text-body-strong text-ink">Connected to {runpodAccount.displayName}</p>
            <p className="text-body-small text-muted mt-1">
              You can now add RunPod targets for sweeps and deployments.
            </p>
          </div>
        )}

        <ModalFooter onCancel={() => { setShowConnectRunpod(false); setConnectSuccess(false); setApiKey(""); }}>
          {!connectSuccess ? (
            <Button
              variant="primary"
              onClick={handleConnectRunpod}
              disabled={!apiKey || isConnecting}
            >
              {isConnecting ? "Connecting..." : "Connect"}
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setShowAddTarget(true)}>
              Add a RunPod target
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Request Quota Modal */}
      <Modal
        open={showRequestQuota}
        onClose={() => setShowRequestQuota(false)}
        title="Request more quota"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-1">GPU</label>
              <select
                value={quotaGpu}
                onChange={(e) => setQuotaGpu(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select...</option>
                <option value="L40S">L40S</option>
                <option value="A100 80GB">A100 80GB</option>
                <option value="H100">H100</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">Region</label>
              <select
                value={quotaRegion}
                onChange={(e) => setQuotaRegion(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select...</option>
                <option value="eu-west">eu-west</option>
                <option value="us-east">us-east</option>
                <option value="af-west">af-west</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Max concurrent GPUs</label>
            <input
              type="number"
              value={quotaMax}
              onChange={(e) => setQuotaMax(e.target.value)}
              min={1}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Reason</label>
            <textarea
              value={quotaReason}
              onChange={(e) => setQuotaReason(e.target.value)}
              placeholder="What you'll run and for how long"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
            <p className="text-body-small text-muted mt-1">At least 20 characters</p>
          </div>

          <p className="text-body-small text-muted">We usually reply within one working day.</p>
        </div>

        <ModalFooter onCancel={() => setShowRequestQuota(false)}>
          <Button
            variant="primary"
            onClick={handleRequestQuota}
            disabled={!quotaGpu || !quotaRegion || !quotaMax || quotaReason.length < 20}
          >
            Request
          </Button>
        </ModalFooter>
      </Modal>

      {/* Add Target Modal */}
      <Modal
        open={showAddTarget}
        onClose={() => setShowAddTarget(false)}
        title="Add RunPod target"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Name</label>
            <input
              type="text"
              placeholder="e.g., RunPod · EU L40S"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">GPU types</label>
            <p className="text-body-small text-muted mb-2">Select GPUs in priority order</p>
            <div className="space-y-2">
              {runpodGpuTypes.slice(0, 3).map((gpu) => (
                <label key={gpu.gpuTypeId} className="flex items-center gap-3 p-2 rounded-sm hover:bg-panel cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <span className="text-body text-ink flex-1">{gpu.displayName}</span>
                  <span className="text-body-small text-muted">{formatMoney(gpu.onDemandHourlyMicros)}/hr</span>
                  <Badge tone={gpu.availability === "high" ? "healthy" : gpu.availability === "medium" ? "neutral" : "alert"}>
                    {gpu.availability}
                  </Badge>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Cloud type</label>
            <div className="flex gap-2">
              <button className="flex-1 p-3 rounded-sm border border-ember bg-ember-tint text-left">
                <p className="text-body-strong text-ink">Secure Cloud</p>
                <p className="text-body-small text-muted">Isolated, enterprise-grade</p>
              </button>
              <button className="flex-1 p-3 rounded-sm border border-line bg-card text-left">
                <p className="text-body-strong text-ink">Community Cloud</p>
                <p className="text-body-small text-muted">Cheaper, sweeps only</p>
              </button>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Max instances</label>
            <input
              type="number"
              defaultValue={8}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAddTarget(false)}>
          <Button variant="primary">
            Add target
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
