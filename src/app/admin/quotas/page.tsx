"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, DataTable, Modal, ModalFooter } from "@/components/ui";
import { quotaRequests } from "@/lib/mock";

export default function AdminQuotasPage() {
  const [showDecide, setShowDecide] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [decision, setDecision] = useState<"approve" | "deny">("approve");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");

  const statusTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    pending: "promoted",
    approved: "healthy",
    denied: "neutral",
  };

  const handleDecide = (requestId: string, action: "approve" | "deny") => {
    setSelectedRequest(requestId);
    setDecision(action);
    setShowDecide(true);
    setNote("");
    setReason("");
  };

  return (
    <AdminShell>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Quota requests</h1>
          <p className="text-body text-muted mt-1">
            GPU quota increase requests from workspaces
          </p>
        </div>

        <Card>
          <SectionHeader title="Pending requests" />
          <DataTable
            columns={[
              {
                key: "workspace",
                header: "Workspace",
                render: (item) => (
                  <span className="text-body-strong text-ink">{item.workspaceName}</span>
                ),
              },
              {
                key: "gpu",
                header: "GPU",
                render: (item) => (
                  <span className="text-body text-ink">{item.gpuType}</span>
                ),
              },
              { key: "region", header: "Region" },
              {
                key: "quota",
                header: "Quota",
                render: (item) => (
                  <span className="text-body text-ink">
                    {item.currentAmount} → {item.requestedAmount}
                  </span>
                ),
              },
              {
                key: "reason",
                header: "Reason",
                className: "w-1/4",
                render: (item) => (
                  <span className="text-body-small text-muted">{item.reason}</span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (item) => (
                  <Badge tone={statusTone[item.status]}>{item.status}</Badge>
                ),
              },
              {
                key: "actions",
                header: "",
                render: (item) => item.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="small"
                      icon={X}
                      onClick={() => handleDecide(item.id, "deny")}
                    >
                      Deny
                    </Button>
                    <Button
                      variant="primary"
                      size="small"
                      icon={Check}
                      onClick={() => handleDecide(item.id, "approve")}
                    >
                      Approve
                    </Button>
                  </div>
                ),
              },
            ]}
            data={quotaRequests}
            keyField="id"
          />

          {quotaRequests.filter(r => r.status === "pending").length === 0 && (
            <p className="text-body text-muted text-center py-8">
              No pending quota requests
            </p>
          )}
        </Card>
      </div>

      {/* Decide Modal */}
      <Modal
        open={showDecide}
        onClose={() => setShowDecide(false)}
        title={decision === "approve" ? "Approve quota request" : "Deny quota request"}
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Note to customer</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={decision === "approve"
                ? "Your quota has been increased..."
                : "We're unable to approve this request at this time..."}
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
            <p className="text-body-small text-muted mt-1">This note will be shown to the customer.</p>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Internal reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you making this decision?"
              rows={2}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowDecide(false)}>
          <Button variant={decision === "approve" ? "primary" : "secondary"} disabled={reason.length < 10}>
            {decision === "approve" ? "Approve" : "Deny"} request
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
