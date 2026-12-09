"use client";

import { useState, useEffect } from "react";
import { Plus, Search, History, Trash2, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, Drawer, CodeBlock, Banner, EmptyState
} from "@/components/ui";
import { secrets as mockSecrets, unresolvedSecretRefs, pipelines, clients, type Secret } from "@/lib/mock";

type SecretScope = "workspace" | "client_workspace" | "pipeline";

export default function SecretsPage() {
  const [secretsList, setSecretsList] = useState<Secret[]>(mockSecrets);
  const [scopeFilter, setScopeFilter] = useState<"all" | SecretScope>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Add/Replace modal
  const [showAddSecret, setShowAddSecret] = useState(false);
  const [editingSecret, setEditingSecret] = useState<Secret | null>(null);
  const [secretName, setSecretName] = useState("");
  const [secretValue, setSecretValue] = useState("");
  const [showSecretValue, setShowSecretValue] = useState(false);
  const [secretScope, setSecretScope] = useState<SecretScope>("workspace");
  const [secretClientId, setSecretClientId] = useState("");
  const [secretPipelineId, setSecretPipelineId] = useState("");
  const [secretDescription, setSecretDescription] = useState("");

  // Version history drawer
  const [showHistory, setShowHistory] = useState(false);
  const [historySecret, setHistorySecret] = useState<Secret | null>(null);

  // Delete modal
  const [showDelete, setShowDelete] = useState(false);
  const [deletingSecret, setDeletingSecret] = useState<Secret | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  // Name validation
  const nameRegex = /^[A-Z][A-Z0-9_]{1,63}$/;
  const isNameValid = nameRegex.test(secretName);

  const filteredSecrets = secretsList.filter(s => {
    if (scopeFilter !== "all" && s.scope !== scopeFilter) return false;
    if (searchQuery && !s.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleAddSecret = (prefillName?: string) => {
    setEditingSecret(null);
    setSecretName(prefillName || "");
    setSecretValue("");
    setShowSecretValue(false);
    setSecretScope("workspace");
    setSecretClientId("");
    setSecretPipelineId("");
    setSecretDescription("");
    setShowAddSecret(true);
  };

  const handleReplaceSecret = (secret: Secret) => {
    setEditingSecret(secret);
    setSecretName(secret.name);
    setSecretValue("");
    setShowSecretValue(false);
    setSecretScope(secret.scope);
    setSecretClientId(secret.clientWorkspaceId);
    setSecretPipelineId(secret.pipelineId);
    setSecretDescription(secret.description);
    setShowAddSecret(true);
  };

  const handleSubmitSecret = () => {
    if (editingSecret) {
      // Replace existing
      setSecretsList(secretsList.map(s =>
        s.id === editingSecret.id
          ? {
              ...s,
              version: s.version + 1,
              last4: secretValue.slice(-4),
              description: secretDescription,
              updated: { by: { userId: "usr_me", displayName: "You", via: "web" }, at: new Date().toISOString() },
            }
          : s
      ));
    } else {
      // Add new
      const newSecret: Secret = {
        id: `sec_${Date.now()}`,
        name: secretName,
        scope: secretScope,
        clientWorkspaceId: secretScope === "client_workspace" ? secretClientId : "",
        pipelineId: secretScope === "pipeline" ? secretPipelineId : "",
        description: secretDescription,
        version: 1,
        last4: secretValue.slice(-4),
        usedBy: [],
        updated: { by: { userId: "usr_me", displayName: "You", via: "web" }, at: new Date().toISOString() },
      };
      setSecretsList([newSecret, ...secretsList]);
    }
    setShowAddSecret(false);
    setSecretValue("");
  };

  const handleViewHistory = (secret: Secret) => {
    setHistorySecret(secret);
    setShowHistory(true);
  };

  const handleDeleteSecret = (secret: Secret) => {
    setDeletingSecret(secret);
    setDeleteConfirmName("");
    setShowDelete(true);
  };

  const handleConfirmDelete = () => {
    if (deletingSecret) {
      setSecretsList(secretsList.filter(s => s.id !== deletingSecret.id));
    }
    setShowDelete(false);
  };

  const getScopeLabel = (secret: Secret) => {
    if (secret.scope === "workspace") return "Workspace";
    if (secret.scope === "client_workspace") {
      const client = clients.find(c => c.name.toLowerCase().includes(secret.clientWorkspaceId.replace("cws_", "").replace("_", " ")));
      return `Client · ${client?.name || secret.clientWorkspaceId}`;
    }
    if (secret.scope === "pipeline") {
      const pipeline = pipelines.find(p => p.name === secret.pipelineId.replace("pl_", "").replace("_", "-"));
      return `Pipeline · ${pipeline?.name || secret.pipelineId}`;
    }
    return secret.scope;
  };

  const needsConfirmDelete = deletingSecret && deletingSecret.usedBy.length > 0;

  return (
    <AppShell
      section="SETTINGS"
      title="Secrets"
      action={{ label: "Add secret", icon: Plus, onClick: () => handleAddSecret() }}
    >
      <div className="space-y-6">
        <p className="text-body text-muted">
          Tokens and keys your pipelines use. Values are encrypted and never shown again after you save them.
        </p>

        {/* Unresolved references banner */}
        {unresolvedSecretRefs.length > 0 && (
          <Banner
            variant="warning"
            action={{
              label: "Add it",
              onClick: () => handleAddSecret(unresolvedSecretRefs[0].name),
            }}
          >
            {unresolvedSecretRefs[0].pipeline} references <code className="font-mono">{unresolvedSecretRefs[0].name}</code>, which isn't set.
          </Banner>
        )}

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as typeof scopeFilter)}
            className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
          >
            <option value="all">All scopes</option>
            <option value="workspace">Workspace</option>
            <option value="client_workspace">Client</option>
            <option value="pipeline">Pipeline</option>
          </select>

          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search secrets..."
              className="w-full h-10 pl-9 pr-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        {/* Secrets table */}
        <Card>
          {filteredSecrets.length === 0 && secretsList.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="No secrets yet"
              description="Reference one in revamak.yaml as secret:NAME, then add its value here."
              action={{ label: "Add secret", icon: Plus, onClick: () => handleAddSecret() }}
            />
          ) : filteredSecrets.length === 0 ? (
            <p className="text-body text-muted py-8 text-center">No secrets match your filters.</p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <DataTable
                  columns={[
                    { key: "name", header: "Name", render: (item) => (
                      <code className="text-code text-ink">{item.name}</code>
                    )},
                    { key: "scope", header: "Scope", render: (item) => getScopeLabel(item) },
                    { key: "value", header: "Value", render: (item) => (
                      <code className="text-code text-muted">
                        {item.last4 ? `••••${item.last4}` : "••••••"}
                      </code>
                    )},
                    { key: "usedBy", header: "Used by", render: (item) => (
                      <div className="flex flex-wrap gap-1">
                        {item.usedBy.slice(0, 2).map((u, i) => (
                          <Badge key={i} tone="neutral">{u}</Badge>
                        ))}
                        {item.usedBy.length > 2 && (
                          <Badge tone="neutral">+{item.usedBy.length - 2}</Badge>
                        )}
                      </div>
                    )},
                    { key: "updated", header: "Last changed", render: (item) => (
                      <span className="text-body-small text-muted">
                        {item.updated.by.displayName} · <RelativeTime iso={item.updated.at} />
                      </span>
                    )},
                    { key: "lastAccessedAt", header: "Last accessed", render: (item) => (
                      item.lastAccessedAt ? <RelativeTime iso={item.lastAccessedAt} /> : "Never"
                    )},
                    { key: "actions", header: "", render: (item) => (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReplaceSecret(item)}
                          className="text-body-small text-muted hover:text-ink"
                          title="Replace"
                        >
                          Replace
                        </button>
                        <button
                          onClick={() => handleViewHistory(item)}
                          className="text-body-small text-muted hover:text-ink"
                          title="History"
                        >
                          <History size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteSecret(item)}
                          className="text-body-small text-ember-text hover:text-ember"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )},
                  ]}
                  data={filteredSecrets}
                  keyField="id"
                />
              </div>

              {/* Mobile list */}
              <div className="md:hidden">
                <ListRowGroup>
                  {filteredSecrets.map(secret => (
                    <ListRow
                      key={secret.id}
                      title={secret.name}
                      meta={<>{getScopeLabel(secret)} · <RelativeTime iso={secret.updated.at} /></>}
                      trailing={
                        <button
                          onClick={() => handleReplaceSecret(secret)}
                          className="text-body-small text-ember-text"
                        >
                          Replace
                        </button>
                      }
                    />
                  ))}
                </ListRowGroup>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Add/Replace Secret Modal */}
      <Modal
        open={showAddSecret}
        onClose={() => setShowAddSecret(false)}
        title={editingSecret ? "Replace secret" : "Add secret"}
      >
        <div className="space-y-4">
          {editingSecret && (
            <p className="text-body text-muted">
              Running jobs keep the old value. New runs and deployments use the new one.
            </p>
          )}

          <div>
            <label className="text-body-small text-muted block mb-1">Name</label>
            <input
              type="text"
              value={secretName}
              onChange={(e) => setSecretName(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
              placeholder="HF_TOKEN"
              disabled={!!editingSecret}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-code text-ink placeholder:text-muted disabled:bg-panel disabled:text-muted"
            />
            {secretName && !isNameValid && (
              <p className="text-body-small text-ember-text mt-1">
                Must be UPPER_SNAKE_CASE, start with a letter, 2-64 characters.
              </p>
            )}
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Value</label>
            <div className="relative">
              <textarea
                value={secretValue}
                onChange={(e) => setSecretValue(e.target.value)}
                placeholder="Paste your secret here"
                rows={3}
                autoComplete="off"
                className={`w-full px-3 py-2 bg-card border border-line rounded-sm text-code text-ink placeholder:text-muted resize-none ${
                  showSecretValue ? "" : "text-security-disc"
                }`}
                style={!showSecretValue ? { WebkitTextSecurity: "disc" } as React.CSSProperties : undefined}
              />
              <button
                type="button"
                onClick={() => setShowSecretValue(!showSecretValue)}
                className="absolute top-2 right-2 p-1 text-muted hover:text-ink"
              >
                {showSecretValue ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {!editingSecret && (
            <div>
              <label className="text-body-small text-muted block mb-1">Scope</label>
              <select
                value={secretScope}
                onChange={(e) => setSecretScope(e.target.value as SecretScope)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="workspace">Workspace</option>
                <option value="client_workspace">Client workspace</option>
                <option value="pipeline">Pipeline</option>
              </select>
            </div>
          )}

          {secretScope === "client_workspace" && !editingSecret && (
            <div>
              <label className="text-body-small text-muted block mb-1">Client</label>
              <select
                value={secretClientId}
                onChange={(e) => setSecretClientId(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select a client</option>
                {clients.map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          {secretScope === "pipeline" && !editingSecret && (
            <div>
              <label className="text-body-small text-muted block mb-1">Pipeline</label>
              <select
                value={secretPipelineId}
                onChange={(e) => setSecretPipelineId(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select a pipeline</option>
                {pipelines.map(p => (
                  <option key={p.name} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-body-small text-muted block mb-1">Description (optional)</label>
            <input
              type="text"
              value={secretDescription}
              onChange={(e) => setSecretDescription(e.target.value)}
              placeholder="What this secret is for"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAddSecret(false)}>
          <Button
            variant="primary"
            onClick={handleSubmitSecret}
            disabled={!secretValue || (!editingSecret && (!isNameValid || !secretName))}
          >
            {editingSecret ? "Replace value" : "Save secret"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Version History Drawer */}
      <Drawer
        open={showHistory}
        onClose={() => setShowHistory(false)}
        title={`${historySecret?.name} · History`}
      >
        {historySecret && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
              <Badge tone="healthy">Current</Badge>
              <span className="text-body text-ink">Version {historySecret.version}</span>
            </div>

            <ListRowGroup>
              {Array.from({ length: historySecret.version }, (_, i) => historySecret.version - i).map((v) => (
                <ListRow
                  key={v}
                  title={`Version ${v}`}
                  meta={v === historySecret.version
                    ? <>{historySecret.updated.by.displayName} · <RelativeTime iso={historySecret.updated.at} /></>
                    : "Previous version"
                  }
                  trailing={v === historySecret.version ? <Badge tone="healthy">Current</Badge> : null}
                />
              ))}
            </ListRowGroup>

            <p className="text-body-small text-muted">
              Values are not shown in history. Only the version number and who made the change.
            </p>
          </div>
        )}
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete secret"
      >
        {deletingSecret && (
          <div className="space-y-4">
            {needsConfirmDelete ? (
              <>
                <div className="flex items-start gap-3 p-3 bg-ember-tint border border-ember/20 rounded-sm">
                  <AlertTriangle className="text-ember-text flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <p className="text-body-strong text-ember-text">This secret is in use</p>
                    <p className="text-body text-ink mt-1">
                      These will fail until you add the secret again:
                    </p>
                    <ul className="mt-2 space-y-1">
                      {deletingSecret.usedBy.map((u, i) => (
                        <li key={i} className="text-body-small text-muted">• {u}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <label className="text-body-small text-muted block mb-1">
                    Type <code className="font-mono">{deletingSecret.name}</code> to confirm
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmName}
                    onChange={(e) => setDeleteConfirmName(e.target.value)}
                    placeholder={deletingSecret.name}
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-code text-ink placeholder:text-muted"
                  />
                </div>
              </>
            ) : (
              <p className="text-body text-ink">
                Delete <code className="font-mono">{deletingSecret.name}</code>?
              </p>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setShowDelete(false)}>
          <Button
            variant="ember"
            onClick={handleConfirmDelete}
            disabled={needsConfirmDelete === true && deleteConfirmName !== deletingSecret?.name}
          >
            Delete secret
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}

function formatRelativeTimeValue(isoString: string): string {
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

function RelativeTime({ iso }: { iso: string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    setValue(formatRelativeTimeValue(iso));
  }, [iso]);

  if (value === null) return null;
  return <>{value}</>;
}
