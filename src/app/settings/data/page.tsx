"use client";

import { useState, useEffect } from "react";
import { Download, Trash2, AlertTriangle, Loader2, Check, X } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Toggle, Modal, ModalFooter, DataTable, ListRow, ListRowGroup } from "@/components/ui";
import { dataSettings, exports as mockExports, type ExportStatus, type ExportSummary } from "@/lib/mock";

const retentionOptions = [7, 30, 90, 180, 365];

const statusTone: Record<ExportStatus, "healthy" | "neutral" | "alert" | "promoted"> = {
  queued: "neutral",
  running: "promoted",
  ready: "healthy",
  failed: "alert",
  expired: "neutral",
};

const statusLabel: Record<ExportStatus, string> = {
  queued: "Queued",
  running: "Running",
  ready: "Ready",
  failed: "Failed",
  expired: "Expired",
};

export default function DataSettingsPage() {
  const [telemetryRetention, setTelemetryRetention] = useState(dataSettings.telemetryRetentionDays);
  const [artefactRetention, setArtefactRetention] = useState(dataSettings.artefactRetentionDays);
  const [captureTraffic, setCaptureTraffic] = useState(dataSettings.captureTrafficDefault);
  const [exportsList, setExportsList] = useState<ExportSummary[]>(mockExports);
  const [deletionScheduled, setDeletionScheduled] = useState<string | null>(dataSettings.deletionPurgeAt || null);

  // Export state
  const [exportIncludes, setExportIncludes] = useState({
    specs: true,
    sweeps: true,
    benchmarks: true,
    recipes: true,
    deployments: true,
    telemetry: true,
    auditLog: true,
    members: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  // Delete workspace modal
  const [showDeleteWorkspace, setShowDeleteWorkspace] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const workspaceName = "Northwind ML";

  const hasRetentionChanges =
    telemetryRetention !== dataSettings.telemetryRetentionDays ||
    artefactRetention !== dataSettings.artefactRetentionDays;

  const handleRequestExport = () => {
    setIsExporting(true);

    // Simulate export creation
    const newExport: ExportSummary = {
      exportId: `exp_${Date.now()}`,
      status: "queued",
      include: Object.entries(exportIncludes)
        .filter(([_, v]) => v)
        .map(([k]) => k),
      sizeBytes: 0,
      requestedBy: "You",
      requestedAt: new Date().toISOString(),
    };
    setExportsList([newExport, ...exportsList]);

    // Simulate progress
    setTimeout(() => {
      setExportsList(prev =>
        prev.map(e =>
          e.exportId === newExport.exportId ? { ...e, status: "running" as ExportStatus } : e
        )
      );
    }, 1000);

    setTimeout(() => {
      setExportsList(prev =>
        prev.map(e =>
          e.exportId === newExport.exportId
            ? {
                ...e,
                status: "ready" as ExportStatus,
                sizeBytes: 1_500_000_000,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              }
            : e
        )
      );
      setIsExporting(false);
    }, 4000);
  };

  const handleScheduleDeletion = () => {
    const purgeDate = new Date();
    purgeDate.setDate(purgeDate.getDate() + 30);
    setDeletionScheduled(purgeDate.toISOString());
    setShowDeleteWorkspace(false);
  };

  const handleCancelDeletion = () => {
    setDeletionScheduled(null);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "—";
    if (bytes < 1_000_000) return `${(bytes / 1_000).toFixed(0)} KB`;
    if (bytes < 1_000_000_000) return `${(bytes / 1_000_000).toFixed(0)} MB`;
    return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
  };

  const hasRunningExport = exportsList.some(e => e.status === "queued" || e.status === "running");

  return (
    <AppShell section="SETTINGS" title="Data">
      <div className="space-y-6">
        <p className="text-body text-muted">
          Data region, retention, traffic capture, export and deletion for the workspace.{" "}
          <a href="/settings/profile" className="text-ember-text hover:underline">
            Looking for your personal data? Go to Profile & security.
          </a>
        </p>

        {/* Data region */}
        <Card>
          <SectionHeader title="Data region" />
          <div className="flex justify-between items-center py-3">
            <span className="text-body text-muted">Region</span>
            <span className="text-body text-ink">
              {dataSettings.dataRegion === "eu" ? "EU (Frankfurt)" : "US (Virginia)"}
            </span>
          </div>
          <p className="text-body-small text-muted">
            Set when the workspace was created. Contact support to move it.
          </p>
        </Card>

        {/* Retention */}
        <Card>
          <SectionHeader title="Retention" />
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-line">
              <div>
                <p className="text-body-strong text-ink">Telemetry</p>
                <p className="text-body-small text-muted">Logs, metrics, and traces</p>
              </div>
              <select
                value={telemetryRetention}
                onChange={(e) => setTelemetryRetention(parseInt(e.target.value))}
                className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {retentionOptions.map(days => (
                  <option
                    key={days}
                    value={days}
                    disabled={days > dataSettings.maxRetentionDays}
                  >
                    {days} days{days > dataSettings.maxRetentionDays ? " (Upgrade)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-body-strong text-ink">Artefacts</p>
                <p className="text-body-small text-muted">Sweep results, benchmark data, model weights</p>
              </div>
              <select
                value={artefactRetention}
                onChange={(e) => setArtefactRetention(parseInt(e.target.value))}
                className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {retentionOptions.map(days => (
                  <option
                    key={days}
                    value={days}
                    disabled={days > dataSettings.maxRetentionDays}
                  >
                    {days} days{days > dataSettings.maxRetentionDays ? " (Upgrade)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {hasRetentionChanges && (
              <div className="flex gap-3 justify-end pt-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setTelemetryRetention(dataSettings.telemetryRetentionDays);
                    setArtefactRetention(dataSettings.artefactRetentionDays);
                  }}
                >
                  Discard
                </Button>
                <Button variant="primary">Save</Button>
              </div>
            )}
          </div>
        </Card>

        {/* Traffic capture */}
        <Card>
          <SectionHeader title="Traffic capture" />
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-body-strong text-ink">Capture traffic for replay benchmarks by default</p>
              <p className="text-body-small text-muted">
                Captured requests are redacted and kept for the telemetry retention period. You can turn this off per pipeline.
              </p>
            </div>
            <Toggle checked={captureTraffic} onChange={setCaptureTraffic} />
          </div>
        </Card>

        {/* Export workspace data */}
        <Card>
          <SectionHeader title="Export workspace data" />
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(exportIncludes).map(([key, value]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setExportIncludes({ ...exportIncludes, [key]: e.target.checked })}
                    className="w-4 h-4 rounded border-line text-ember"
                  />
                  <span className="text-body text-ink capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
                </label>
              ))}
            </div>

            <Button
              variant="primary"
              icon={hasRunningExport ? Loader2 : Download}
              onClick={handleRequestExport}
              disabled={hasRunningExport || Object.values(exportIncludes).every(v => !v)}
            >
              {hasRunningExport ? "Export in progress" : "Request export"}
            </Button>

            {/* Exports table */}
            {exportsList.length > 0 && (
              <div className="mt-6">
                <p className="text-label-mono text-muted mb-2">RECENT EXPORTS</p>
                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      { key: "requestedBy", header: "Requested", render: (item) => (
                        <span className="text-body text-ink">
                          {item.requestedBy} · <RelativeTime iso={item.requestedAt} />
                        </span>
                      )},
                      { key: "include", header: "Includes", render: (item) => (
                        item.include.length > 0 ? item.include.slice(0, 3).join(", ") + (item.include.length > 3 ? "..." : "") : "All"
                      )},
                      { key: "status", header: "Status", render: (item) => (
                        <div className="flex items-center gap-2">
                          <Badge tone={statusTone[item.status]}>{statusLabel[item.status]}</Badge>
                          {item.status === "running" && <Loader2 size={14} className="animate-spin text-ember" />}
                        </div>
                      )},
                      { key: "size", header: "Size", render: (item) => formatBytes(item.sizeBytes) },
                      { key: "action", header: "", render: (item) => (
                        item.status === "ready" ? (
                          <div>
                            <Button variant="secondary" icon={Download} onClick={() => {}}>
                              Download
                            </Button>
                            {item.expiresAt && (
                              <p className="text-body-small text-muted mt-1">
                                Link expires in <TimeUntil iso={item.expiresAt} />
                              </p>
                            )}
                          </div>
                        ) : null
                      )},
                    ]}
                    data={exportsList}
                    keyField="exportId"
                  />
                </div>

                <div className="md:hidden">
                  <ListRowGroup>
                    {exportsList.map(exp => (
                      <ListRow
                        key={exp.exportId}
                        title={<>{exp.requestedBy} · <RelativeTime iso={exp.requestedAt} /></>}
                        meta={formatBytes(exp.sizeBytes)}
                        trailing={<Badge tone={statusTone[exp.status]}>{statusLabel[exp.status]}</Badge>}
                      />
                    ))}
                  </ListRowGroup>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Delete workspace */}
        <Card variant="alert">
          <SectionHeader title="Delete workspace" />
          <div className="space-y-4">
            <p className="text-body text-ink">
              Production endpoints stop immediately. Everything is deleted for good after 30 days. You can cancel until then.
            </p>
            <Button variant="ember" icon={Trash2} onClick={() => setShowDeleteWorkspace(true)}>
              Delete workspace...
            </Button>
          </div>
        </Card>
      </div>

      {/* Delete Workspace Modal */}
      <Modal
        open={showDeleteWorkspace}
        onClose={() => setShowDeleteWorkspace(false)}
        title="Delete workspace"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-ember-tint border border-ember/20 rounded-sm">
            <AlertTriangle className="text-ember-text flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-body-strong text-ember-text">This action has serious consequences</p>
              <ul className="mt-2 space-y-1 text-body text-ink">
                <li>• All production endpoints will stop immediately</li>
                <li>• All data will be permanently deleted after 30 days</li>
                <li>• All team members will lose access</li>
              </ul>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">
              Type <code className="font-mono">{workspaceName}</code> to confirm
            </label>
            <input
              type="text"
              value={deleteConfirmName}
              onChange={(e) => setDeleteConfirmName(e.target.value)}
              placeholder={workspaceName}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowDeleteWorkspace(false)}>
          <Button
            variant="ember"
            onClick={handleScheduleDeletion}
            disabled={deleteConfirmName !== workspaceName}
          >
            Schedule deletion
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}

function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString();
}

function formatTimeUntilValue(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) return "< 1 hour";
  if (diffHours < 24) return `${diffHours}h`;
  return `${Math.floor(diffHours / 24)}d`;
}

function RelativeTime({ iso }: { iso: string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    setValue(formatRelativeTime(iso));
  }, [iso]);

  if (value === null) return null;
  return <>{value}</>;
}

function TimeUntil({ iso }: { iso: string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    setValue(formatTimeUntilValue(iso));
  }, [iso]);

  if (value === null) return null;
  return <>{value}</>;
}
