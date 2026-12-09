"use client";

import { useState, useEffect } from "react";
import { Check, X, AlertCircle, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, Modal, ModalFooter, SegmentedControl
} from "@/components/ui";
import { pendingClientRollout } from "@/lib/mock";

type TabValue = "waiting" | "decided";

export default function ClientApprovalsPage() {
  const [activeTab, setActiveTab] = useState<TabValue>("waiting");
  const [showRolloutDrawer, setShowRolloutDrawer] = useState(false);
  const [comment, setComment] = useState("");
  const [isDeciding, setIsDeciding] = useState(false);
  const [decision, setDecision] = useState<"approved" | "declined" | null>(null);

  // Client-side date
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const formatWaitingTime = (dateString: string) => {
    if (!now) return "—";
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  const rollout = pendingClientRollout;
  const isWaiting = rollout.state === "AWAITING_CLIENT_APPROVAL" && !decision;

  const handleApprove = async () => {
    setIsDeciding(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setDecision("approved");
    setIsDeciding(false);
  };

  const handleDecline = async () => {
    if (!comment.trim()) return;
    setIsDeciding(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setDecision("declined");
    setIsDeciding(false);
  };

  const tabs: { value: TabValue; label: string }[] = [
    { value: "waiting", label: "Waiting" },
    { value: "decided", label: "Decided" },
  ];

  return (
    <AppShell section="CLIENT" title="Approvals">
      <div className="space-y-6">
        <SegmentedControl
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === "waiting" && (
          <Card>
            <SectionHeader title="Waiting for your approval" />

            {isWaiting ? (
              <div className="space-y-4">
                <button
                  onClick={() => setShowRolloutDrawer(true)}
                  className="w-full p-4 bg-panel rounded-sm border border-line hover:border-ember transition-colors text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-sm bg-ember-tint flex items-center justify-center">
                        <AlertCircle size={20} className="text-ember-text" />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">Change to {rollout.endpointName}</p>
                        <p className="text-body-small text-muted">
                          Waiting {formatWaitingTime(rollout.waitingSince)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-muted" />
                  </div>
                </button>
              </div>
            ) : (
              <p className="text-body text-muted">No items waiting for your approval.</p>
            )}
          </Card>
        )}

        {activeTab === "decided" && (
          <Card>
            <SectionHeader title="Your decisions" />

            {decision ? (
              <div className="p-4 bg-panel rounded-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-strong text-ink">Change to {rollout.endpointName}</p>
                    <p className="text-body-small text-muted">
                      {decision === "approved" ? "Approved" : "Declined"} by you · just now
                    </p>
                  </div>
                  <Badge tone={decision === "approved" ? "healthy" : "alert"}>
                    {decision === "approved" ? "Approved" : "Declined"}
                  </Badge>
                </div>
              </div>
            ) : (
              <p className="text-body text-muted">No decisions yet.</p>
            )}
          </Card>
        )}
      </div>

      {/* Rollout Approval Modal */}
      <Modal
        open={showRolloutDrawer}
        onClose={() => setShowRolloutDrawer(false)}
        title={`Change to ${rollout.endpointName}`}
        size="large"
      >
        <div className="space-y-6">
          {/* Status */}
          {!decision && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-ember animate-pulse" />
              <span className="text-body text-ember-text">Pending your approval</span>
            </div>
          )}

          {decision && (
            <div className="flex items-center gap-2">
              {decision === "approved" ? (
                <>
                  <Check size={16} className="text-healthy" />
                  <span className="text-body text-healthy">Approved by you · just now</span>
                </>
              ) : (
                <>
                  <X size={16} className="text-ember-text" />
                  <span className="text-body text-ember-text">Declined by you · just now</span>
                </>
              )}
            </div>
          )}

          {/* Summary */}
          <div>
            <p className="text-heading-section text-ink">{rollout.clientSummary}</p>
          </div>

          {/* Gate result */}
          <div className="p-4 bg-healthy-tint rounded-sm border border-healthy">
            <div className="flex items-center gap-2 mb-3">
              <Check size={16} className="text-healthy" />
              <span className="text-body-strong text-ink">Quality gate passed</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-body-small">
              <div>
                <span className="text-muted">Quality: </span>
                <span className="text-ink">{rollout.gateResult.quality}</span>
              </div>
              <div>
                <span className="text-muted">Latency: </span>
                <span className="text-ink">{rollout.gateResult.latency}</span>
              </div>
              <div>
                <span className="text-muted">Error rate: </span>
                <span className="text-ink">{rollout.gateResult.errorRate}</span>
              </div>
            </div>
          </div>

          {/* Rollout plan */}
          <div className="p-4 bg-panel rounded-sm">
            <p className="text-body-small text-muted mb-1">Rollout plan</p>
            <p className="text-body text-ink">{rollout.rolloutPlan}</p>
          </div>

          {/* Comment */}
          {!decision && (
            <div>
              <label className="text-body-small text-muted block mb-1">
                Comment {activeTab === "waiting" && "(required if declining)"}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional comment..."
                rows={3}
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
              />
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowRolloutDrawer(false)}>
          {!decision && !isDeciding && (
            <>
              <Button
                variant="secondary"
                onClick={handleDecline}
                disabled={!comment.trim()}
              >
                Decline
              </Button>
              <Button
                variant="primary"
                onClick={handleApprove}
              >
                Approve
              </Button>
            </>
          )}
          {isDeciding && (
            <div className="flex items-center gap-2 text-muted">
              <div className="w-4 h-4 border-2 border-ember border-t-transparent rounded-full animate-spin" />
              <span>Processing...</span>
            </div>
          )}
          {decision && (
            <Button variant="primary" onClick={() => setShowRolloutDrawer(false)}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
