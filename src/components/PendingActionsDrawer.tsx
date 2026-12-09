"use client";

import { useState, useEffect } from "react";
import { Clock, Check, X, AlertTriangle, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Badge, Button, Card } from "@/components/ui";
import { proposals, type ActionProposal, type ProposalStatus } from "@/lib/mock";

interface PendingActionsDrawerProps {
  open: boolean;
  onClose: () => void;
  proposalId?: string;
}

const statusConfig: Record<ProposalStatus, { label: string; tone: "healthy" | "alert" | "neutral" | "promoted"; icon: React.ElementType }> = {
  pending: { label: "Pending", tone: "promoted", icon: Clock },
  confirmed: { label: "Confirmed", tone: "healthy", icon: Check },
  applied: { label: "Applied", tone: "healthy", icon: Check },
  rejected: { label: "Rejected", tone: "neutral", icon: X },
  expired: { label: "Expired", tone: "neutral", icon: Clock },
  failed: { label: "Failed", tone: "alert", icon: AlertTriangle },
};

export function PendingActionsDrawer({ open, onClose, proposalId }: PendingActionsDrawerProps) {
  const [selectedProposal, setSelectedProposal] = useState<ActionProposal | null>(null);
  const [localProposals, setLocalProposals] = useState<ActionProposal[]>(proposals);
  const [isDeciding, setIsDeciding] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [countdown, setCountdown] = useState<string>("");

  // Select proposal when drawer opens
  useEffect(() => {
    if (open) {
      if (proposalId) {
        const proposal = localProposals.find(p => p.id === proposalId);
        setSelectedProposal(proposal || null);
      } else {
        // Show first pending proposal or first in list
        const pending = localProposals.find(p => p.status === "pending");
        setSelectedProposal(pending || localProposals[0] || null);
      }
    }
  }, [open, proposalId, localProposals]);

  // Countdown timer
  useEffect(() => {
    if (!selectedProposal || selectedProposal.status !== "pending") {
      setCountdown("");
      return;
    }

    const updateCountdown = () => {
      const now = new Date().getTime();
      const expires = new Date(selectedProposal.expiresAt).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setCountdown("Expired");
        setLocalProposals(prev =>
          prev.map(p => p.id === selectedProposal.id ? { ...p, status: "expired" as ProposalStatus } : p)
        );
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setCountdown(`${minutes}:${seconds.toString().padStart(2, "0")}`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [selectedProposal]);

  const handleConfirm = async () => {
    if (!selectedProposal) return;
    setIsDeciding(true);

    // Simulate API call - first confirm
    setLocalProposals(prev =>
      prev.map(p => p.id === selectedProposal.id ? { ...p, status: "confirmed" as ProposalStatus } : p)
    );

    await new Promise(resolve => setTimeout(resolve, 1500));

    // Then applied
    setLocalProposals(prev =>
      prev.map(p => p.id === selectedProposal.id
        ? { ...p, status: "applied" as ProposalStatus, result: "Rollout ro_7732 started" }
        : p
      )
    );
    setIsDeciding(false);
  };

  const handleReject = async () => {
    if (!selectedProposal) return;
    setIsDeciding(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    setLocalProposals(prev =>
      prev.map(p => p.id === selectedProposal.id ? { ...p, status: "rejected" as ProposalStatus } : p)
    );
    setIsDeciding(false);
  };

  const formatRelativeTime = (isoString: string): string => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    return date.toLocaleDateString();
  };

  const pendingCount = localProposals.filter(p => p.status === "pending").length;

  return (
    <Drawer open={open} onClose={onClose} title="Pending actions">
      <div className="space-y-4">
        {/* Proposal list */}
        <div className="space-y-2">
          {localProposals.map(proposal => {
            const config = statusConfig[proposal.status];
            const StatusIcon = config.icon;
            const isSelected = selectedProposal?.id === proposal.id;

            return (
              <button
                key={proposal.id}
                onClick={() => setSelectedProposal(proposal)}
                className={`w-full text-left p-3 rounded-sm border transition-colors ${
                  isSelected
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    proposal.status === "pending" ? "bg-ember-tint" : "bg-panel"
                  }`}>
                    <StatusIcon size={16} className={
                      proposal.status === "pending" ? "text-ember" :
                      proposal.status === "applied" ? "text-healthy" :
                      proposal.status === "failed" ? "text-ember-text" : "text-muted"
                    } />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body text-ink truncate">{proposal.summary}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-label-mono text-muted bg-panel px-1 py-0.5 rounded text-xs">
                        {proposal.method}
                      </code>
                      <span className="text-body-small text-muted">
                        {proposal.requestedByName} via {proposal.clientName}
                      </span>
                    </div>
                  </div>
                  <Badge tone={config.tone}>{config.label}</Badge>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected proposal detail */}
        {selectedProposal && (
          <Card className="mt-6">
            {/* Status line */}
            <div className="flex items-center gap-2 mb-4">
              {selectedProposal.status === "pending" && (
                <>
                  <div className="w-2 h-2 rounded-full bg-ember animate-pulse" />
                  <span className="text-body text-ember-text">Pending your approval</span>
                </>
              )}
              {selectedProposal.status === "confirmed" && (
                <>
                  <div className="w-4 h-4 border-2 border-ember border-t-transparent rounded-full animate-spin" />
                  <span className="text-body text-ember-text">Applying...</span>
                </>
              )}
              {selectedProposal.status === "applied" && (
                <>
                  <Check size={16} className="text-healthy" />
                  <span className="text-body text-healthy">Applied · just now</span>
                </>
              )}
              {selectedProposal.status === "rejected" && (
                <>
                  <X size={16} className="text-muted" />
                  <span className="text-body text-muted">Rejected · just now</span>
                </>
              )}
              {selectedProposal.status === "expired" && (
                <>
                  <Clock size={16} className="text-muted" />
                  <span className="text-body text-muted">Expired</span>
                </>
              )}
              {selectedProposal.status === "failed" && (
                <>
                  <AlertTriangle size={16} className="text-ember-text" />
                  <span className="text-body text-ember-text">Failed</span>
                </>
              )}
            </div>

            {/* Summary */}
            <p className="text-heading-section text-ink mb-4">
              {selectedProposal.summary}
            </p>

            {/* Requested by */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center text-body-small text-muted">
                {selectedProposal.requestedByName.charAt(0)}
              </div>
              <div>
                <p className="text-body text-ink">{selectedProposal.requestedByName} via {selectedProposal.clientName}</p>
                <p className="text-body-small text-muted">{formatRelativeTime(selectedProposal.createdAt)}</p>
              </div>
            </div>

            {/* Details (collapsible) */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 text-body-small text-muted hover:text-ink mb-4"
            >
              {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              Details
            </button>

            {showDetails && (
              <div className="mb-4 p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted mb-2">METHOD</p>
                <code className="text-body-small text-ink">{selectedProposal.method}</code>

                <p className="text-label-mono text-muted mt-4 mb-2">ARGUMENTS</p>
                <pre className="text-body-small text-ink overflow-x-auto whitespace-pre-wrap font-mono">
                  {JSON.stringify(JSON.parse(selectedProposal.argsJson), null, 2)}
                </pre>
              </div>
            )}

            {/* What happens next */}
            <p className="text-body-small text-muted mb-4">
              Workspace approval rules and gates still apply after you confirm.
            </p>

            {/* Expiry countdown */}
            {selectedProposal.status === "pending" && countdown && (
              <div className="flex items-center gap-2 mb-4 text-body-small text-muted">
                <Clock size={14} />
                <span>Expires in {countdown}</span>
              </div>
            )}

            {/* Result */}
            {selectedProposal.result && (
              <div className={`p-3 rounded-sm mb-4 ${
                selectedProposal.status === "applied" ? "bg-healthy-tint" : "bg-ember-tint"
              }`}>
                <p className={`text-body ${
                  selectedProposal.status === "applied" ? "text-healthy" : "text-ember-text"
                }`}>
                  {selectedProposal.result}
                </p>
                {selectedProposal.status === "applied" && (
                  <button className="flex items-center gap-1 text-body-small text-healthy hover:underline mt-2">
                    Open rollout <ExternalLink size={12} />
                  </button>
                )}
              </div>
            )}

            {/* Footer actions */}
            {selectedProposal.status === "pending" && (
              <div className="flex gap-3 pt-4 border-t border-line">
                <Button
                  variant="secondary"
                  onClick={handleReject}
                  disabled={isDeciding}
                  fullWidth
                >
                  Reject
                </Button>
                <Button
                  variant="ember"
                  onClick={handleConfirm}
                  disabled={isDeciding}
                  fullWidth
                >
                  Confirm
                </Button>
              </div>
            )}

            {(selectedProposal.status === "applied" || selectedProposal.status === "rejected") && (
              <div className="pt-4 border-t border-line">
                <Button variant="secondary" onClick={onClose} fullWidth>
                  Done
                </Button>
              </div>
            )}
          </Card>
        )}

        {localProposals.length === 0 && (
          <div className="py-12 text-center">
            <Check size={32} className="mx-auto mb-3 text-muted" />
            <p className="text-body text-muted">No pending actions</p>
            <p className="text-body-small text-muted mt-1">
              When AI assistants need approval, their requests will appear here.
            </p>
          </div>
        )}
      </div>
    </Drawer>
  );
}

// Badge component for the notification bell
export function PendingActionsBadge() {
  const pendingCount = proposals.filter(p => p.status === "pending").length;

  if (pendingCount === 0) return null;

  return (
    <div className="absolute -top-1 -right-1 w-3 h-3 bg-ember rounded-full" />
  );
}
