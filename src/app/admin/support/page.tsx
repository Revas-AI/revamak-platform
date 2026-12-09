"use client";

import { useState } from "react";
import { ExternalLink, XCircle } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, DataTable, Modal, ModalFooter } from "@/components/ui";
import { supportSessions } from "@/lib/mock";

export default function AdminSupportPage() {
  const [showEndSession, setShowEndSession] = useState(false);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const handleEndSession = (sessionId: string) => {
    setSelectedSession(sessionId);
    setShowEndSession(true);
    setReason("");
  };

  return (
    <AdminShell>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Support sessions</h1>
          <p className="text-body text-muted mt-1">
            Active and recent support access sessions
          </p>
        </div>

        <Card>
          <SectionHeader title="Active sessions" />
          <DataTable
            columns={[
              {
                key: "workspace",
                header: "Workspace",
                render: (item) => (
                  <span className="text-body-strong text-ink">{item.workspaceName}</span>
                ),
              },
              { key: "staffEmail", header: "Staff" },
              { key: "ticket", header: "Ticket" },
              {
                key: "incident",
                header: "Type",
                render: (item) => (
                  <Badge tone={item.incident ? "alert" : "neutral"}>
                    {item.incident ? "Incident" : "Normal"}
                  </Badge>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (item) => (
                  <Badge tone={item.status === "active" ? "healthy" : "neutral"}>
                    {item.status}
                  </Badge>
                ),
              },
              {
                key: "expires",
                header: "Expires",
                render: (item) => (
                  <span className="text-body-small text-muted">
                    {new Date(item.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                ),
              },
              {
                key: "actions",
                header: "",
                render: (item) => item.status === "active" && (
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="small" icon={ExternalLink}>
                      View
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      icon={XCircle}
                      onClick={() => handleEndSession(item.id)}
                    >
                      End
                    </Button>
                  </div>
                ),
              },
            ]}
            data={supportSessions}
            keyField="id"
          />

          {supportSessions.length === 0 && (
            <p className="text-body text-muted text-center py-8">
              No active support sessions
            </p>
          )}
        </Card>
      </div>

      {/* End Session Modal */}
      <Modal
        open={showEndSession}
        onClose={() => setShowEndSession(false)}
        title="End support session"
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            End this support session? The customer will be notified.
          </p>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you ending this session?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowEndSession(false)}>
          <Button variant="ember" disabled={reason.length < 10}>
            End session
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
