"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Button, DataTable } from "@/components/ui";
import { adminAuditLog } from "@/lib/mock";

export default function AdminAuditPage() {
  const [targetFilter, setTargetFilter] = useState("");

  const filteredLog = adminAuditLog.filter(entry =>
    !targetFilter || entry.target.toLowerCase().includes(targetFilter.toLowerCase())
  );

  const handleExport = () => {
    const csv = [
      ["Timestamp", "Staff", "Action", "Target", "Reason"],
      ...filteredLog.map(e => [
        new Date(e.timestamp).toISOString(),
        e.staffEmail,
        e.action,
        e.target,
        e.reason,
      ]),
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-audit-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-heading-page text-ink">Audit log</h1>
            <p className="text-body text-muted mt-1">
              All staff actions are recorded here
            </p>
          </div>
          <Button variant="secondary" icon={Download} onClick={handleExport}>
            Export CSV
          </Button>
        </div>

        <Card>
          <div className="mb-4">
            <label className="text-body-small text-muted block mb-1">Filter by target</label>
            <input
              type="text"
              value={targetFilter}
              onChange={(e) => setTargetFilter(e.target.value)}
              placeholder="Workspace ID or name..."
              className="w-full max-w-sm h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <DataTable
            columns={[
              {
                key: "timestamp",
                header: "Time",
                render: (item) => (
                  <span className="text-body-small text-muted">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                ),
              },
              {
                key: "staffEmail",
                header: "Staff",
                render: (item) => (
                  <span className="text-body text-ink">{item.staffEmail}</span>
                ),
              },
              {
                key: "action",
                header: "Action",
                render: (item) => (
                  <code className="text-body-small text-ink bg-panel px-1.5 py-0.5 rounded font-mono">
                    {item.action}
                  </code>
                ),
              },
              {
                key: "target",
                header: "Target",
                render: (item) => (
                  <span className="text-body text-ink font-mono">{item.target}</span>
                ),
              },
              {
                key: "reason",
                header: "Reason",
                className: "w-1/3",
                render: (item) => (
                  <span className="text-body-small text-muted">{item.reason}</span>
                ),
              },
            ]}
            data={filteredLog}
            keyField="id"
          />

          {filteredLog.length === 0 && (
            <div className="py-12 text-center">
              <FileText size={32} className="mx-auto mb-3 text-muted" />
              <p className="text-body text-muted">No audit entries found</p>
            </div>
          )}
        </Card>
      </div>
    </AdminShell>
  );
}
