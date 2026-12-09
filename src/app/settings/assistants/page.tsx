"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Link, Search, Terminal, Code, Check, ArrowRight, XCircle, Clock, Loader2, Circle } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Toggle, CodeBlock, Modal, ModalFooter, Drawer, SegmentedControl
} from "@/components/ui";
import {
  assistantSettings, connectedApps, codeRuns, codeRunDetail, proposals,
  type ConnectedApp, type CodeRun, type ActionProposal, type ProposalStatus, type RunOutcome
} from "@/lib/mock";

type TabValue = "overview" | "pending" | "runs";

const scopeLabel: Record<string, string> = {
  read: "Read",
  read_propose: "Read + propose",
};

const outcomeTone: Record<RunOutcome, "healthy" | "alert" | "neutral"> = {
  ok: "healthy",
  error: "alert",
  timeout: "neutral",
  limit: "neutral",
};

const proposalStatusTone: Record<ProposalStatus, "healthy" | "alert" | "neutral" | "promoted"> = {
  pending: "promoted",
  confirmed: "promoted",
  applied: "healthy",
  rejected: "neutral",
  expired: "neutral",
  failed: "alert",
};

export default function AssistantsPage() {
  return (
    <Suspense fallback={<AssistantsPageFallback />}>
      <AssistantsPageContent />
    </Suspense>
  );
}

function AssistantsPageFallback() {
  return (
    <AppShell section="settings" title="Assistants">
      <div className="animate-pulse space-y-6">
        <div className="h-32 bg-panel rounded-sm" />
        <div className="h-64 bg-panel rounded-sm" />
      </div>
    </AppShell>
  );
}

function AssistantsPageContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabValue) || "overview";
  const initialProposal = searchParams.get("proposal");

  const [activeTab, setActiveTab] = useState<TabValue>(initialTab);
  const [settings, setSettings] = useState(assistantSettings);
  const [apps, setApps] = useState<ConnectedApp[]>(connectedApps);
  const [proposalsList, setProposalsList] = useState<ActionProposal[]>(proposals);

  // Settings confirmations
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);

  // Revoke confirmation
  const [showRevoke, setShowRevoke] = useState(false);
  const [revokingApp, setRevokingApp] = useState<ConnectedApp | null>(null);

  // Run detail drawer
  const [showRunDetail, setShowRunDetail] = useState(false);
  const [selectedRun, setSelectedRun] = useState<CodeRun | null>(null);

  // Proposal drawer
  const [showProposal, setShowProposal] = useState(initialProposal !== null);
  const [selectedProposal, setSelectedProposal] = useState<ActionProposal | null>(
    initialProposal ? proposalsList.find(p => p.id === initialProposal) || null : null
  );

  const pendingCount = proposalsList.filter(p => p.status === "pending").length;

  const handleToggleEnabled = (value: boolean) => {
    if (!value) {
      setShowDisableConfirm(true);
    } else {
      setSettings({ ...settings, enabled: true });
    }
  };

  const confirmDisable = () => {
    setSettings({ ...settings, enabled: false });
    setShowDisableConfirm(false);
  };

  const handleRevoke = (app: ConnectedApp) => {
    setRevokingApp(app);
    setShowRevoke(true);
  };

  const confirmRevoke = () => {
    if (revokingApp) {
      setApps(apps.filter(a => a.grantId !== revokingApp.grantId));
    }
    setShowRevoke(false);
  };

  const handleViewRun = (run: CodeRun) => {
    setSelectedRun(run);
    setShowRunDetail(true);
  };

  const handleViewProposal = (proposal: ActionProposal) => {
    setSelectedProposal(proposal);
    setShowProposal(true);
  };

  const handleConfirmProposal = () => {
    if (selectedProposal) {
      setProposalsList(proposalsList.map(p =>
        p.id === selectedProposal.id
          ? { ...p, status: "applied" as ProposalStatus, result: "Action completed" }
          : p
      ));
      setSelectedProposal({ ...selectedProposal, status: "applied", result: "Action completed" });
    }
  };

  const handleRejectProposal = () => {
    if (selectedProposal) {
      setProposalsList(proposalsList.map(p =>
        p.id === selectedProposal.id
          ? { ...p, status: "rejected" as ProposalStatus }
          : p
      ));
      setShowProposal(false);
    }
  };

  const tabs: { value: TabValue; label: string; badge?: number }[] = [
    { value: "overview", label: "Overview" },
    { value: "pending", label: "Pending actions", badge: pendingCount },
    { value: "runs", label: "Runs" },
  ];

  return (
    <AppShell section="SETTINGS" title="AI assistants">
      <div className="space-y-6">
        <p className="text-body text-muted">
          Let Claude, Cursor and other MCP clients work with this workspace. They write code that runs in a sandbox with no internet access, and they ask before changing anything.
        </p>

        {/* Tabs */}
        <SegmentedControl options={tabs} value={activeTab} onChange={setActiveTab} />

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Connect card */}
            <Card>
              <SectionHeader title="Connect" />
              <div className="space-y-4">
                <div>
                  <p className="text-label-mono text-muted mb-2">REMOTE</p>
                  <CodeBlock code="https://mcp.revamak.app" />
                  <p className="text-body-small text-muted mt-1">
                    Add this as a custom connector or MCP server in your assistant.
                  </p>
                </div>

                <div>
                  <p className="text-label-mono text-muted mb-2">LOCAL</p>
                  <CodeBlock code="revamak mcp" />
                  <p className="text-body-small text-muted mt-1">
                    For assistants on your computer. Uses your CLI sign-in.
                  </p>
                </div>

                <p className="text-body-small text-muted">
                  Works with Claude, Claude Code, Cursor and any MCP client.{" "}
                  <a href="/guides/ai-assistants" className="text-ember-text hover:underline">Setup guide</a>
                </p>

                {/* How it works */}
                <div className="pt-4 border-t border-line">
                  <p className="text-label-mono text-muted mb-3">HOW IT WORKS</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center flex-shrink-0">
                        <Search size={16} className="text-muted" />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">1. Searches the API</p>
                        <p className="text-body-small text-muted">Reads your pipelines, deployments, and monitoring data</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center flex-shrink-0">
                        <Terminal size={16} className="text-muted" />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">2. Runs in a sandbox</p>
                        <p className="text-body-small text-muted">Code executes with no internet access</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center flex-shrink-0">
                        <Check size={16} className="text-muted" />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">3. Asks before changes</p>
                        <p className="text-body-small text-muted">You confirm every action that modifies data</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Settings */}
            <Card className={!settings.enabled ? "opacity-60" : ""}>
              <SectionHeader title="Workspace settings" />
              <div className="space-y-0 divide-y divide-line">
                <div className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-body-strong text-ink">Assistants enabled</p>
                    <p className="text-body-small text-muted">Allow MCP clients to connect to this workspace</p>
                  </div>
                  <Toggle checked={settings.enabled} onChange={handleToggleEnabled} />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-body-strong text-ink">Allow assistants to propose changes</p>
                    <p className="text-body-small text-muted">Off means assistants can only read</p>
                  </div>
                  <Toggle
                    checked={settings.allowPropose}
                    onChange={(v) => setSettings({ ...settings, allowPropose: v })}
                    disabled={!settings.enabled}
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-body-strong text-ink">Roll back without confirmation</p>
                    <p className="text-body-small text-muted">Rollback is the safe direction. Every other change still needs confirmation.</p>
                  </div>
                  <Toggle
                    checked={settings.rollbackWithoutConfirm}
                    onChange={(v) => setSettings({ ...settings, rollbackWithoutConfirm: v })}
                    disabled={!settings.enabled}
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-body-strong text-ink">Keep run code for</p>
                    <p className="text-body-small text-muted">Code is deleted after this period</p>
                  </div>
                  <select
                    value={settings.codeRetentionDays}
                    onChange={(e) => setSettings({ ...settings, codeRetentionDays: parseInt(e.target.value) })}
                    disabled={!settings.enabled}
                    className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink disabled:opacity-50"
                  >
                    <option value={7}>7 days</option>
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Connected apps */}
            <Card>
              <SectionHeader title="Connected apps" />
              {apps.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-body text-muted">No assistants connected yet.</p>
                  <p className="text-body-small text-muted mt-1">
                    Use the URL above to connect your first assistant.
                  </p>
                </div>
              ) : (
                <>
                  <div className="hidden md:block">
                    <DataTable
                      columns={[
                        { key: "clientName", header: "App", render: (item) => (
                          <div className="flex items-center gap-2">
                            <span className="text-body text-ink">{item.clientName}</span>
                            {item.verified && <Badge tone="healthy">Verified</Badge>}
                          </div>
                        )},
                        { key: "userName", header: "Person" },
                        { key: "scope", header: "Scope", render: (item) => (
                          <Badge tone={item.scope === "read_propose" ? "promoted" : "neutral"}>
                            {scopeLabel[item.scope]}
                          </Badge>
                        )},
                        { key: "connectedAt", header: "Connected", render: (item) => formatRelativeTime(item.connectedAt) },
                        { key: "lastUsedAt", header: "Last used", render: (item) => item.lastUsedAt ? formatRelativeTime(item.lastUsedAt) : "Never" },
                        { key: "runs7d", header: "Runs (7d)" },
                        { key: "revoke", header: "", render: (item) => (
                          <button
                            onClick={() => handleRevoke(item)}
                            className="text-body-small text-ember-text hover:underline"
                          >
                            Revoke
                          </button>
                        )},
                      ]}
                      data={apps}
                      keyField="grantId"
                    />
                  </div>

                  <div className="md:hidden">
                    <ListRowGroup>
                      {apps.map(app => (
                        <ListRow
                          key={app.grantId}
                          title={app.clientName}
                          meta={`${app.userName} · ${app.runs7d} runs`}
                          trailing={<Badge tone={app.scope === "read_propose" ? "promoted" : "neutral"}>{scopeLabel[app.scope]}</Badge>}
                        />
                      ))}
                    </ListRowGroup>
                  </div>
                </>
              )}
            </Card>
          </>
        )}

        {/* Pending Tab */}
        {activeTab === "pending" && (
          <Card>
            <SectionHeader title="Pending actions" subtitle={`${pendingCount} pending`} />
            {proposalsList.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-body text-muted">No proposals yet.</p>
              </div>
            ) : (
              <ListRowGroup>
                {proposalsList.map(proposal => (
                  <ListRow
                    key={proposal.id}
                    title={proposal.summary}
                    meta={`${proposal.requestedByName} via ${proposal.clientName} · ${formatRelativeTime(proposal.createdAt)}`}
                    trailing={
                      <div className="flex items-center gap-2">
                        <Badge tone="neutral">{proposal.method}</Badge>
                        <Badge tone={proposalStatusTone[proposal.status]}>
                          {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                        </Badge>
                      </div>
                    }
                    onClick={() => handleViewProposal(proposal)}
                  />
                ))}
              </ListRowGroup>
            )}
          </Card>
        )}

        {/* Runs Tab */}
        {activeTab === "runs" && (
          <Card>
            <SectionHeader title="Code runs" />
            {codeRuns.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-body text-muted">No runs yet.</p>
              </div>
            ) : (
              <>
                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      { key: "at", header: "Time", render: (item) => formatRelativeTime(item.at) },
                      { key: "userName", header: "Person" },
                      { key: "clientName", header: "App" },
                      { key: "durationMs", header: "Duration", render: (item) => `${(item.durationMs / 1000).toFixed(1)} s` },
                      { key: "apiCalls", header: "API calls" },
                      { key: "proposals", header: "Proposals", render: (item) => (
                        item.proposals > 0 ? (
                          <button className="text-ember-text hover:underline">{item.proposals}</button>
                        ) : "0"
                      )},
                      { key: "outcome", header: "Outcome", render: (item) => (
                        <Badge tone={outcomeTone[item.outcome]}>{item.outcome}</Badge>
                      )},
                    ]}
                    data={codeRuns}
                    keyField="id"
                    onRowClick={handleViewRun}
                  />
                </div>

                <div className="md:hidden">
                  <ListRowGroup>
                    {codeRuns.map(run => (
                      <ListRow
                        key={run.id}
                        title={`${run.clientName} · ${formatRelativeTime(run.at)}`}
                        meta={`${run.userName} · ${run.apiCalls} calls · ${run.proposals} proposals`}
                        trailing={<Badge tone={outcomeTone[run.outcome]}>{run.outcome}</Badge>}
                        onClick={() => handleViewRun(run)}
                      />
                    ))}
                  </ListRowGroup>
                </div>
              </>
            )}
          </Card>
        )}
      </div>

      {/* Disable Confirmation Modal */}
      <Modal
        open={showDisableConfirm}
        onClose={() => setShowDisableConfirm(false)}
        title="Turn off assistants"
      >
        <p className="text-body text-ink">
          Connected apps stop working until you turn this back on.
        </p>
        <ModalFooter onCancel={() => setShowDisableConfirm(false)}>
          <Button variant="ember" onClick={confirmDisable}>
            Turn off
          </Button>
        </ModalFooter>
      </Modal>

      {/* Revoke Confirmation Modal */}
      <Modal
        open={showRevoke}
        onClose={() => setShowRevoke(false)}
        title="Revoke access"
      >
        <p className="text-body text-ink">
          Revoke {revokingApp?.clientName}'s access to this workspace? {revokingApp?.userName} will need to connect again.
        </p>
        <ModalFooter onCancel={() => setShowRevoke(false)}>
          <Button variant="ember" onClick={confirmRevoke}>
            Revoke access
          </Button>
        </ModalFooter>
      </Modal>

      {/* Run Detail Drawer */}
      <Drawer
        open={showRunDetail}
        onClose={() => setShowRunDetail(false)}
        title={selectedRun ? `Run by ${selectedRun.userName} via ${selectedRun.clientName}` : "Run details"}
      >
        {selectedRun && (
          <div className="space-y-6">
            <div className="text-body-small text-muted">{formatRelativeTime(selectedRun.at)}</div>

            <div>
              <p className="text-label-mono text-muted mb-2">CODE</p>
              <div className="bg-night rounded-sm p-4 overflow-x-auto">
                <pre className="text-code text-on-night whitespace-pre-wrap">{codeRunDetail.code}</pre>
              </div>
            </div>

            <div>
              <p className="text-label-mono text-muted mb-2">OUTPUT</p>
              <div className="bg-night rounded-sm p-4 overflow-x-auto">
                <pre className="text-code text-on-night whitespace-pre-wrap">{codeRunDetail.output}</pre>
              </div>
            </div>

            <div>
              <p className="text-label-mono text-muted mb-2">API CALLS</p>
              <ListRowGroup>
                {codeRunDetail.calls.map((call, i) => (
                  <ListRow
                    key={i}
                    title={call.method}
                    meta={`${call.durationMs} ms`}
                    trailing={
                      <div className="flex items-center gap-2">
                        {call.proposal && <Badge tone="promoted">Proposal</Badge>}
                        <Badge tone={call.status === "ok" ? "healthy" : "alert"}>{call.status}</Badge>
                      </div>
                    }
                  />
                ))}
              </ListRowGroup>
            </div>
          </div>
        )}
      </Drawer>

      {/* Proposal Drawer */}
      <Drawer
        open={showProposal}
        onClose={() => setShowProposal(false)}
        title="Proposal"
      >
        {selectedProposal && (
          <div className="space-y-6">
            {/* Status */}
            <div className="flex items-center gap-2">
              {selectedProposal.status === "pending" && (
                <>
                  <div className="w-2 h-2 rounded-full bg-ember animate-pulse" />
                  <span className="text-body text-ember-text">Pending</span>
                </>
              )}
              {selectedProposal.status === "applied" && (
                <>
                  <Check size={16} className="text-healthy" />
                  <span className="text-body text-healthy">Applied</span>
                </>
              )}
              {selectedProposal.status === "rejected" && (
                <>
                  <XCircle size={16} className="text-muted" />
                  <span className="text-body text-muted">Rejected</span>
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
                  <XCircle size={16} className="text-ember-text" />
                  <span className="text-body text-ember-text">Failed</span>
                </>
              )}
            </div>

            {/* Summary */}
            <p className="text-heading-section text-ink">{selectedProposal.summary}</p>

            {/* Requested by */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-panel flex items-center justify-center">
                <span className="text-body-strong text-ink">{selectedProposal.requestedByName.charAt(0)}</span>
              </div>
              <div>
                <p className="text-body text-ink">{selectedProposal.requestedByName} via {selectedProposal.clientName}</p>
                <p className="text-body-small text-muted">{formatRelativeTime(selectedProposal.createdAt)}</p>
              </div>
            </div>

            {/* Details */}
            <details className="group">
              <summary className="text-label-mono text-muted cursor-pointer hover:text-ink">
                DETAILS
              </summary>
              <div className="mt-2 bg-night rounded-sm p-4 overflow-x-auto">
                <pre className="text-code text-on-night whitespace-pre-wrap">
                  {JSON.stringify(JSON.parse(selectedProposal.argsJson), null, 2)}
                </pre>
              </div>
            </details>

            {/* Result */}
            {selectedProposal.result && (
              <div className={`p-3 rounded-sm ${selectedProposal.status === "failed" ? "bg-ember-tint" : "bg-healthy-tint"}`}>
                <p className={`text-body ${selectedProposal.status === "failed" ? "text-ember-text" : "text-healthy"}`}>
                  {selectedProposal.result}
                </p>
              </div>
            )}

            {/* Expiry countdown for pending */}
            {selectedProposal.status === "pending" && (
              <div className="text-body-small text-muted">
                Expires {formatTimeUntil(selectedProposal.expiresAt)}
              </div>
            )}

            {/* What happens next */}
            {selectedProposal.status === "pending" && (
              <p className="text-body-small text-muted">
                Workspace approval rules and gates still apply after you confirm.
              </p>
            )}

            {/* Actions */}
            {selectedProposal.status === "pending" && (
              <div className="flex gap-3 pt-4 border-t border-line">
                <Button variant="secondary" onClick={handleRejectProposal} fullWidth>
                  Reject
                </Button>
                <Button variant="ember" onClick={handleConfirmProposal} fullWidth>
                  Confirm
                </Button>
              </div>
            )}
          </div>
        )}
      </Drawer>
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
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

function formatTimeUntil(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 0) return "Expired";
  if (diffMins < 60) return `in ${diffMins} min`;

  const diffHours = Math.floor(diffMins / 60);
  return `in ${diffHours}h ${diffMins % 60}m`;
}
