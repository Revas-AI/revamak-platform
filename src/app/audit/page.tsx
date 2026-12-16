"use client";

import { useState } from "react";
import { ScrollText, Download, Filter, Search, Calendar, User, GitBranch, Settings, Shield, AlertTriangle, CheckCircle, UserPlus } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, DataTable, Modal, ModalFooter } from "@/components/ui";
import { auditStats, auditLog, type AuditEntry } from "@/lib/mock";

const actionConfig: Record<string, { icon: typeof GitBranch; color: string; bg: string; label: string }> = {
  "prompt.deployed": { icon: GitBranch, color: "text-healthy", bg: "bg-healthy/10", label: "Prompt Deployed" },
  "prompt.created": { icon: GitBranch, color: "text-muted", bg: "bg-panel", label: "Prompt Created" },
  "prompt.updated": { icon: GitBranch, color: "text-muted", bg: "bg-panel", label: "Prompt Updated" },
  "config.changed": { icon: Settings, color: "text-ember-text", bg: "bg-ember-tint", label: "Config Changed" },
  "user.invited": { icon: UserPlus, color: "text-ember-text", bg: "bg-ember-tint", label: "User Invited" },
  "endpoint.created": { icon: GitBranch, color: "text-healthy", bg: "bg-healthy/10", label: "Endpoint Created" },
  "guardrail.updated": { icon: Shield, color: "text-ember-text", bg: "bg-ember-tint", label: "Guardrail Updated" },
  "incident.resolved": { icon: CheckCircle, color: "text-healthy", bg: "bg-healthy/10", label: "Incident Resolved" },
};

export default function AuditPage() {
  const [selectedEntry, setSelectedEntry] = useState<AuditEntry | null>(null);
  const [filterAction, setFilterAction] = useState<string>("all");
  const [filterUser, setFilterUser] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("7d");

  const filteredLog = auditLog.filter(entry => {
    if (filterAction !== "all" && entry.action !== filterAction) return false;
    if (filterUser && !entry.user.toLowerCase().includes(filterUser.toLowerCase())) return false;
    if (searchQuery && !entry.resource.toLowerCase().includes(searchQuery.toLowerCase()) && !entry.details.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const uniqueUsers = [...new Set(auditLog.map(e => e.user))];
  const uniqueActions = [...new Set(auditLog.map(e => e.action))];

  return (
    <AppShell
      section="OPERATE"
      title="Audit Log"
      action={{ label: "Export", icon: Download, onClick: () => {} }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={auditStats} />

        {/* Filters */}
        <Card>
          <div className="p-4">
            <div className="flex flex-wrap gap-4 items-center">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resources or details..."
                  className="w-full h-9 pl-9 pr-3 bg-card border border-line rounded-sm text-body text-ink"
                />
              </div>

              {/* Date range */}
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-muted" />
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="24h">Last 24 hours</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
              </div>

              {/* Action filter */}
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="all">All actions</option>
                {uniqueActions.map(action => (
                  <option key={action} value={action}>{actionConfig[action]?.label || action}</option>
                ))}
              </select>

              {/* User filter */}
              <select
                value={filterUser}
                onChange={(e) => setFilterUser(e.target.value)}
                className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">All users</option>
                {uniqueUsers.map(user => (
                  <option key={user} value={user}>{user}</option>
                ))}
              </select>

              {(filterAction !== "all" || filterUser || searchQuery) && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => {
                    setFilterAction("all");
                    setFilterUser("");
                    setSearchQuery("");
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Audit log table */}
        <Card>
          <SectionHeader
            title={`Audit Log (${filteredLog.length})`}
            subtitle="All changes and deployments"
          />
          <DataTable
            keyField="id"
            columns={[
              {
                key: "timestamp",
                header: "Time",
                className: "w-28",
                render: (row: AuditEntry) => (
                  <span className="text-body-small text-muted">{row.timestamp}</span>
                )
              },
              {
                key: "action",
                header: "Action",
                className: "w-40",
                render: (row: AuditEntry) => {
                  const config = actionConfig[row.action];
                  const ActionIcon = config?.icon || ScrollText;
                  return (
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${config?.bg || "bg-panel"}`}>
                        <ActionIcon size={12} className={config?.color || "text-muted"} />
                      </div>
                      <span className="text-body-small text-ink">{config?.label || row.action}</span>
                    </div>
                  );
                }
              },
              {
                key: "user",
                header: "User",
                className: "w-44",
                render: (row: AuditEntry) => (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-panel flex items-center justify-center">
                      <User size={12} className="text-muted" />
                    </div>
                    <span className="text-body-small text-ink truncate">{row.user}</span>
                  </div>
                )
              },
              {
                key: "resource",
                header: "Resource",
                className: "w-48",
                render: (row: AuditEntry) => (
                  <span className="text-body-small text-ink font-mono">{row.resource}</span>
                )
              },
              {
                key: "details",
                header: "Details",
                render: (row: AuditEntry) => (
                  <span className="text-body-small text-muted">{row.details}</span>
                )
              },
              {
                key: "ipAddress",
                header: "IP",
                className: "w-28",
                render: (row: AuditEntry) => (
                  <span className="text-body-small text-muted font-mono">{row.ipAddress}</span>
                )
              }
            ]}
            data={filteredLog}
            onRowClick={(row) => setSelectedEntry(row)}
          />
        </Card>

        {/* Quick filters by action type */}
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(actionConfig).slice(0, 4).map(([action, config]) => {
            const count = auditLog.filter(e => e.action === action).length;
            const ActionIcon = config.icon;
            return (
              <Card
                key={action}
                className={`cursor-pointer transition-colors ${filterAction === action ? "ring-2 ring-ember" : "hover:bg-panel/50"}`}
                onClick={() => setFilterAction(filterAction === action ? "all" : action)}
              >
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded ${config.bg}`}>
                      <ActionIcon size={20} className={config.color} />
                    </div>
                    <div>
                      <p className="text-body-strong text-ink">{config.label}</p>
                      <p className="text-body-small text-muted">{count} events</p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Entry Detail Modal */}
      <Modal
        open={!!selectedEntry}
        onClose={() => setSelectedEntry(null)}
        title="Audit Entry Details"
      >
        {selectedEntry && (
          <div className="space-y-6">
            {/* Action badge */}
            <div className="flex items-center gap-3">
              {(() => {
                const config = actionConfig[selectedEntry.action];
                const ActionIcon = config?.icon || ScrollText;
                return (
                  <>
                    <div className={`p-2 rounded ${config?.bg || "bg-panel"}`}>
                      <ActionIcon size={20} className={config?.color || "text-muted"} />
                    </div>
                    <div>
                      <p className="text-body-strong text-ink">{config?.label || selectedEntry.action}</p>
                      <p className="text-body-small text-muted">{selectedEntry.timestamp}</p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-small text-muted">User</p>
                <p className="text-body-strong text-ink">{selectedEntry.user}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">IP Address</p>
                <p className="text-body text-ink font-mono">{selectedEntry.ipAddress}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Resource</p>
                <p className="text-body text-ink font-mono">{selectedEntry.resource}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Action</p>
                <p className="text-body text-ink">{selectedEntry.action}</p>
              </div>
            </div>

            {/* Details */}
            <div>
              <p className="text-label-mono text-muted mb-2">DETAILS</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <p className="text-body text-ink">{selectedEntry.details}</p>
                </div>
              </Card>
            </div>

            {/* Raw JSON */}
            <div>
              <p className="text-label-mono text-muted mb-2">RAW EVENT</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <pre className="text-body-small text-ink font-mono whitespace-pre-wrap">
{JSON.stringify({
  id: selectedEntry.id,
  timestamp: selectedEntry.timestamp,
  action: selectedEntry.action,
  user: selectedEntry.user,
  resource: selectedEntry.resource,
  details: selectedEntry.details,
  ipAddress: selectedEntry.ipAddress
}, null, 2)}
                  </pre>
                </div>
              </Card>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedEntry(null)}>
          <Button variant="secondary" icon={Download}>Export</Button>
          <Button variant="secondary" onClick={() => setSelectedEntry(null)}>Close</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
