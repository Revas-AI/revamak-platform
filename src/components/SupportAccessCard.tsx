"use client";

import { useState, useEffect } from "react";
import { Clock, Shield, XCircle, AlertTriangle, Check } from "lucide-react";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, Modal, ModalFooter } from "@/components/ui";
import { supportAccessRequests, type SupportAccessRequest } from "@/lib/mock";

const statusTone: Record<string, "healthy" | "neutral" | "alert" | "promoted"> = {
  awaiting_customer_approval: "promoted",
  active: "healthy",
  ended: "neutral",
  denied: "neutral",
};

const statusLabel: Record<string, string> = {
  awaiting_customer_approval: "Waiting for approval",
  active: "Active",
  ended: "Ended",
  denied: "Denied",
};

export function SupportAccessCard() {
  const [requests, setRequests] = useState<SupportAccessRequest[]>(supportAccessRequests);

  // Confirmation modal
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"allow" | "deny" | "end" | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<SupportAccessRequest | null>(null);

  const handleAllow = (request: SupportAccessRequest) => {
    setSelectedRequest(request);
    setConfirmAction("allow");
    setShowConfirm(true);
  };

  const handleDeny = (request: SupportAccessRequest) => {
    setSelectedRequest(request);
    setConfirmAction("deny");
    setShowConfirm(true);
  };

  const handleEndAccess = (request: SupportAccessRequest) => {
    setSelectedRequest(request);
    setConfirmAction("end");
    setShowConfirm(true);
  };

  const confirmAction_ = () => {
    if (!selectedRequest) return;

    if (confirmAction === "allow") {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 2);
      setRequests(requests.map(r =>
        r.id === selectedRequest.id
          ? { ...r, status: "active" as const, expiresAt: expiresAt.toISOString() }
          : r
      ));
    } else if (confirmAction === "deny") {
      setRequests(requests.map(r =>
        r.id === selectedRequest.id
          ? { ...r, status: "denied" as const }
          : r
      ));
    } else if (confirmAction === "end") {
      setRequests(requests.map(r =>
        r.id === selectedRequest.id
          ? { ...r, status: "ended" as const }
          : r
      ));
    }

    setShowConfirm(false);
    setSelectedRequest(null);
    setConfirmAction(null);
  };

  const activeRequest = requests.find(r => r.status === "active");
  const pendingRequest = requests.find(r => r.status === "awaiting_customer_approval");

  return (
    <>
      <Card>
        <SectionHeader title="Support access" subtitle="Allow Revamak support to view your workspace read-only" />

        {/* Active access warning */}
        {activeRequest && (
          <div className={`p-3 rounded-sm mb-4 flex items-start gap-3 ${
            activeRequest.incident ? "bg-ember-tint border border-ember" : "bg-healthy-tint border border-healthy/20"
          }`}>
            <Shield size={20} className={activeRequest.incident ? "text-ember-text" : "text-healthy"} />
            <div className="flex-1">
              <p className={`text-body-strong ${activeRequest.incident ? "text-ember-text" : "text-healthy"}`}>
                {activeRequest.incident
                  ? "Revamak support started read-only access for an incident"
                  : "Revamak support can view this workspace"}
              </p>
              <p className="text-body-small text-ink mt-1">
                {activeRequest.incident
                  ? `Started at ${formatTime(activeRequest.requestedAt)}`
                  : `Until ${activeRequest.expiresAt ? formatTime(activeRequest.expiresAt) : "access is ended"}`}
              </p>
            </div>
            <Button variant="secondary" onClick={() => handleEndAccess(activeRequest)}>
              End access
            </Button>
          </div>
        )}

        {/* Pending request */}
        {pendingRequest && (
          <div className="p-4 bg-panel rounded-sm mb-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
                <Shield size={20} className="text-muted" />
              </div>
              <div className="flex-1">
                <p className="text-body-strong text-ink">
                  {pendingRequest.staffName.split(" · ")[0]} from Revamak support
                </p>
                <p className="text-body text-muted">
                  wants to view this workspace read-only for 2 hours
                </p>
                <p className="text-body-small text-muted mt-1">
                  Ticket {pendingRequest.ticket} · <RelativeTime iso={pendingRequest.requestedAt} />
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleDeny(pendingRequest)} fullWidth>
                Deny
              </Button>
              <Button variant="primary" onClick={() => handleAllow(pendingRequest)} fullWidth>
                Allow for 2 hours
              </Button>
            </div>
          </div>
        )}

        {/* Request history */}
        {requests.filter(r => r.status === "ended" || r.status === "denied").length > 0 && (
          <div className="mt-4">
            <p className="text-label-mono text-muted mb-2">HISTORY</p>
            <ListRowGroup>
              {requests
                .filter(r => r.status === "ended" || r.status === "denied")
                .map(request => (
                  <ListRow
                    key={request.id}
                    title={`${request.staffName.split(" · ")[0]} · Ticket ${request.ticket}`}
                    meta={<RelativeTime iso={request.requestedAt} />}
                    trailing={
                      <Badge tone={statusTone[request.status]}>{statusLabel[request.status]}</Badge>
                    }
                  />
                ))}
            </ListRowGroup>
          </div>
        )}

        {!activeRequest && !pendingRequest && requests.filter(r => r.status === "ended" || r.status === "denied").length === 0 && (
          <div className="py-8 text-center">
            <Shield size={32} className="mx-auto mb-3 text-muted" />
            <p className="text-body text-muted">No support access requests</p>
            <p className="text-body-small text-muted mt-1">
              When Revamak support needs to help with your workspace, they'll request access here.
            </p>
          </div>
        )}
      </Card>

      {/* Confirmation Modal */}
      <Modal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title={
          confirmAction === "allow"
            ? "Allow support access"
            : confirmAction === "deny"
            ? "Deny support access"
            : "End support access"
        }
      >
        <div className="space-y-4">
          {confirmAction === "allow" && selectedRequest && (
            <>
              <p className="text-body text-ink">
                Allow {selectedRequest.staffName.split(" · ")[0]} to view this workspace read-only for the next 2 hours?
              </p>
              <div className="p-3 bg-panel rounded-sm">
                <div className="flex items-center gap-2">
                  <Shield size={16} className="text-muted" />
                  <p className="text-body-small text-muted">
                    They can see pipelines, deployments, and monitoring, but can't make changes or see secrets.
                  </p>
                </div>
              </div>
            </>
          )}

          {confirmAction === "deny" && selectedRequest && (
            <p className="text-body text-ink">
              Deny access to {selectedRequest.staffName.split(" · ")[0]}? They won't be able to view your workspace.
            </p>
          )}

          {confirmAction === "end" && selectedRequest && (
            <p className="text-body text-ink">
              End {selectedRequest.staffName.split(" · ")[0]}'s access to this workspace? They'll be disconnected immediately.
            </p>
          )}
        </div>

        <ModalFooter onCancel={() => setShowConfirm(false)}>
          <Button
            variant={confirmAction === "allow" ? "primary" : confirmAction === "deny" ? "secondary" : "ember"}
            onClick={confirmAction_}
          >
            {confirmAction === "allow"
              ? "Allow access"
              : confirmAction === "deny"
              ? "Deny access"
              : "End access"}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

function formatRelativeTimeValue(isoString: string): string {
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

function RelativeTime({ iso }: { iso: string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    setValue(formatRelativeTimeValue(iso));
  }, [iso]);

  if (value === null) return null;
  return <>{value}</>;
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
