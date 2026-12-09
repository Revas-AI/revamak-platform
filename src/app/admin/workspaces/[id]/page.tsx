"use client";

import { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { Users, Server, DollarSign, AlertTriangle, Shield, Ban, Play, CreditCard } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, StatCard, StatGrid, Modal, ModalFooter } from "@/components/ui";
import { adminWorkspaces, adminAuditLog } from "@/lib/mock";

function WorkspaceContent() {
  const params = useParams();
  const workspaceId = params.id as string;

  const workspace = adminWorkspaces.find(ws => ws.id === workspaceId);

  const [showSuspend, setShowSuspend] = useState(false);
  const [showCredit, setShowCredit] = useState(false);
  const [showSupportAccess, setShowSupportAccess] = useState(false);
  const [reason, setReason] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [ticket, setTicket] = useState("");
  const [incident, setIncident] = useState(false);
  const [stopEndpoints, setStopEndpoints] = useState(false);

  if (!workspace) {
    return (
      <AdminShell>
        <div className="max-w-4xl mx-auto">
          <Card>
            <p className="text-body text-muted text-center py-12">
              Workspace not found
            </p>
          </Card>
        </div>
      </AdminShell>
    );
  }

  const statusTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    active: "healthy",
    past_due: "alert",
    suspended: "alert",
    sandbox: "neutral",
  };

  const formatMoney = (micros: number) => `$${(micros / 1_000_000).toLocaleString()}`;

  const stats = [
    { label: "Members", value: String(workspace.memberCount), note: "Active users" },
    { label: "Endpoints", value: String(workspace.endpointCount), note: "Deployed" },
    { label: "Spend this month", value: formatMoney(workspace.spendThisMonthMicros), note: "Usage + services" },
  ];

  const recentAudit = adminAuditLog.filter(e => e.target === workspaceId).slice(0, 5);

  return (
    <AdminShell>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-heading-page text-ink">{workspace.name}</h1>
              <Badge tone={statusTone[workspace.status]}>{workspace.status}</Badge>
              <Badge tone="neutral">{workspace.plan}</Badge>
            </div>
            <p className="text-body text-muted">
              {workspace.slug} · Created {new Date(workspace.createdAt).toLocaleDateString()}
            </p>
            <p className="text-body-small text-muted mt-1">
              Owner: {workspace.ownerEmail}
            </p>
          </div>
        </div>

        {/* Stats */}
        <StatGrid stats={stats} />

        {/* Actions */}
        <Card>
          <SectionHeader title="Actions" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="secondary" icon={Shield} onClick={() => setShowSupportAccess(true)}>
              Support access
            </Button>
            <Button variant="secondary" icon={CreditCard} onClick={() => setShowCredit(true)}>
              Issue credit
            </Button>
            {workspace.status === "active" ? (
              <Button variant="ember" icon={Ban} onClick={() => setShowSuspend(true)}>
                Suspend
              </Button>
            ) : (
              <Button variant="primary" icon={Play}>
                Resume
              </Button>
            )}
          </div>
        </Card>

        {/* Recent audit */}
        <Card>
          <SectionHeader title="Recent admin actions" />
          {recentAudit.length > 0 ? (
            <div className="space-y-3">
              {recentAudit.map(entry => (
                <div key={entry.id} className="p-3 bg-panel rounded-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-body-strong text-ink">{entry.action}</span>
                    <span className="text-body-small text-muted">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-body-small text-muted">{entry.staffEmail}</p>
                  <p className="text-body-small text-ink mt-1">{entry.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body text-muted">No admin actions on this workspace.</p>
          )}
        </Card>
      </div>

      {/* Support Access Modal */}
      <Modal
        open={showSupportAccess}
        onClose={() => setShowSupportAccess(false)}
        title="Request support access"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Ticket number</label>
            <input
              type="text"
              value={ticket}
              onChange={(e) => setTicket(e.target.value)}
              placeholder="#1234"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={incident}
                onChange={(e) => setIncident(e.target.checked)}
                className="w-4 h-4 rounded border-line"
              />
              <span className="text-body text-ink">Incident (immediate access)</span>
            </label>
            {incident && (
              <p className="text-body-small text-ember-text mt-2 ml-6">
                Customer will be notified immediately instead of approving first.
              </p>
            )}
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why do you need access?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowSupportAccess(false)}>
          <Button variant="primary" disabled={reason.length < 10 || !ticket}>
            Request access
          </Button>
        </ModalFooter>
      </Modal>

      {/* Issue Credit Modal */}
      <Modal
        open={showCredit}
        onClose={() => setShowCredit(false)}
        title="Issue credit"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Amount (USD)</label>
            <input
              type="text"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              placeholder="50"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you issuing this credit?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
          {creditAmount && (
            <div className="p-3 bg-healthy-tint rounded-sm border border-healthy">
              <p className="text-body text-healthy">
                ${parseFloat(creditAmount || "0").toFixed(2)} will be credited to {workspace.name}
              </p>
            </div>
          )}
        </div>
        <ModalFooter onCancel={() => setShowCredit(false)}>
          <Button variant="primary" disabled={reason.length < 10 || !creditAmount}>
            Issue ${creditAmount || "0"} credit
          </Button>
        </ModalFooter>
      </Modal>

      {/* Suspend Modal */}
      <Modal
        open={showSuspend}
        onClose={() => setShowSuspend(false)}
        title="Suspend workspace"
      >
        <div className="space-y-4">
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-3">
            <AlertTriangle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This will prevent all workspace activity</p>
              <p className="text-body-small text-ink mt-1">
                Members won't be able to sign in, and deployments will continue running unless stopped.
              </p>
            </div>
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={stopEndpoints}
                onChange={(e) => setStopEndpoints(e.target.checked)}
                className="w-4 h-4 rounded border-line"
              />
              <span className="text-body text-ink">Also stop production endpoints</span>
            </label>
            {stopEndpoints && (
              <div className="p-3 bg-ember-tint border border-ember rounded-sm mt-2 ml-6">
                <p className="text-body-small text-ember-text">
                  Only for abuse. Their customers' apps will fail.
                </p>
              </div>
            )}
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you suspending this workspace?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowSuspend(false)}>
          <Button variant="ember" disabled={reason.length < 10}>
            Suspend workspace
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}

export default function AdminWorkspacePage() {
  return (
    <Suspense fallback={<AdminShell><div className="max-w-4xl mx-auto"><Card><p className="text-center py-12 text-muted">Loading...</p></Card></div></AdminShell>}>
      <WorkspaceContent />
    </Suspense>
  );
}
