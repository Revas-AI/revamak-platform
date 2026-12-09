"use client";

import { useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, DataTable, Modal, ModalFooter, SegmentedControl } from "@/components/ui";
import { abuseReports, type AbuseStatus } from "@/lib/mock";

export default function AdminAbusePage() {
  const [filter, setFilter] = useState<"all" | "open">("open");
  const [showResolve, setShowResolve] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [action, setAction] = useState<"dismiss" | "warn" | "suspend">("dismiss");
  const [reason, setReason] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredReports = abuseReports.filter(r =>
    filter === "all" || r.status === "open"
  );

  const statusTone: Record<AbuseStatus, "healthy" | "alert" | "neutral" | "promoted"> = {
    open: "alert",
    dismissed: "neutral",
    warned: "promoted",
    suspended: "alert",
  };

  const kindLabel: Record<string, string> = {
    payment_fraud: "Payment fraud",
    crypto_mining: "Crypto mining",
    prohibited_content: "Prohibited content",
    api_abuse: "API abuse",
  };

  const handleResolve = (reportId: string) => {
    setSelectedReport(reportId);
    setShowResolve(true);
    setReason("");
    setAction("dismiss");
  };

  const formatAge = (dateString: string) => {
    if (!mounted) return "—";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <AdminShell>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Abuse queue</h1>
          <p className="text-body text-muted mt-1">
            Reports requiring trust & safety review
          </p>
        </div>

        <SegmentedControl
          options={[
            { value: "open", label: `Open (${abuseReports.filter(r => r.status === "open").length})` },
            { value: "all", label: "All" },
          ]}
          value={filter}
          onChange={(v) => setFilter(v as "all" | "open")}
        />

        <Card>
          <DataTable
            columns={[
              {
                key: "kind",
                header: "Type",
                render: (item) => (
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={16} className="text-ember-text" />
                    <span className="text-body text-ink">{kindLabel[item.kind]}</span>
                  </div>
                ),
              },
              {
                key: "workspace",
                header: "Workspace",
                render: (item) => (
                  <span className="text-body-strong text-ink">{item.workspaceName}</span>
                ),
              },
              {
                key: "detail",
                header: "Detail",
                className: "w-1/3",
                render: (item) => (
                  <span className="text-body-small text-muted">{item.detail}</span>
                ),
              },
              {
                key: "age",
                header: "Age",
                render: (item) => (
                  <span className="text-body-small text-muted">{formatAge(item.createdAt)}</span>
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
                render: (item) => item.status === "open" && (
                  <Button variant="secondary" size="small" onClick={() => handleResolve(item.id)}>
                    Resolve
                  </Button>
                ),
              },
            ]}
            data={filteredReports}
            keyField="id"
          />

          {filteredReports.length === 0 && (
            <p className="text-body text-muted text-center py-8">
              No reports in queue
            </p>
          )}
        </Card>
      </div>

      {/* Resolve Modal */}
      <Modal
        open={showResolve}
        onClose={() => setShowResolve(false)}
        title="Resolve abuse report"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-2">Action</label>
            <div className="space-y-2">
              {(["dismiss", "warn", "suspend"] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setAction(a)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    action === a
                      ? a === "suspend" ? "border-ember bg-ember-tint" : "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <p className="text-body-strong text-ink capitalize">{a}</p>
                  <p className="text-body-small text-muted">
                    {a === "dismiss" && "No action taken, report closed"}
                    {a === "warn" && "Send warning email to workspace owner"}
                    {a === "suspend" && "Suspend workspace immediately"}
                  </p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Note (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain your decision..."
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowResolve(false)}>
          <Button variant={action === "suspend" ? "ember" : "primary"} disabled={reason.length < 10}>
            {action === "dismiss" ? "Dismiss" : action === "warn" ? "Send warning" : "Suspend workspace"}
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
