"use client";

import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Plus, ArrowRight, MoreVertical, Check, RefreshCw, XCircle } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  CodeBlock, Toggle, Modal, ModalFooter, EmptyState, SegmentedControl,
  RevealPanel, StatCard, StatGrid, UsageBar
} from "@/components/ui";
import {
  endpointAccess, endpointKeys, createdKeyPlaintext, endpointUsage24h,
  clients as clientWorkspaces, type EndpointKey, type KeyStatus
} from "@/lib/mock";

type TabValue = "access" | "keys" | "limits" | "usage";

const statusTone: Record<KeyStatus, "healthy" | "neutral" | "alert" | "promoted"> = {
  Active: "healthy",
  Rotating: "neutral",
  Revoked: "alert",
  Expired: "neutral",
};

export function EndpointDetailClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const endpointName = (params.name as string) || "support-classifier";

  // Determine initial tab
  const initialTab = (searchParams.get("tab") as TabValue) ||
    (endpointKeys.length === 0 ? "keys" : "access");

  const [activeTab, setActiveTab] = useState<TabValue>(initialTab);
  const [keys, setKeys] = useState<EndpointKey[]>(endpointKeys);

  // Create key modal
  const [showCreateKey, setShowCreateKey] = useState(false);
  const [showRevealPanel, setShowRevealPanel] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [keyClient, setKeyClient] = useState("");
  const [keyRpm, setKeyRpm] = useState("");
  const [keyTpm, setKeyTpm] = useState("");
  const [keyMaxConcurrent, setKeyMaxConcurrent] = useState("");
  const [keyOrigins, setKeyOrigins] = useState("");
  const [keyIps, setKeyIps] = useState("");
  const [keyExpiry, setKeyExpiry] = useState<"never" | "30" | "90" | "365" | "custom">("never");

  // Rotate modal
  const [showRotate, setShowRotate] = useState(false);
  const [rotatingKey, setRotatingKey] = useState<EndpointKey | null>(null);
  const [rotateGrace, setRotateGrace] = useState("24");

  // Revoke modal
  const [showRevoke, setShowRevoke] = useState(false);
  const [revokingKey, setRevokingKey] = useState<EndpointKey | null>(null);

  // Limits state
  const [logPrompts, setLogPrompts] = useState(endpointAccess.logPrompts);
  const [showLogConfirm, setShowLogConfirm] = useState(false);
  const [limitsChanged, setLimitsChanged] = useState(false);

  // Usage state
  const [usageRange, setUsageRange] = useState<"24h" | "7d">("24h");
  const [usageKey, setUsageKey] = useState("all");

  const handleCreateKey = () => {
    setShowCreateKey(true);
    setKeyName("");
    setKeyClient("");
    setKeyRpm("");
    setKeyTpm("");
    setKeyMaxConcurrent("");
    setKeyOrigins("");
    setKeyIps("");
    setKeyExpiry("never");
  };

  const handleSubmitCreateKey = () => {
    // Create the key (mock)
    const newKey: EndpointKey = {
      id: `epk_${Date.now()}`,
      name: keyName,
      masked: "rvk_ep_••••" + Math.random().toString(36).slice(2, 6),
      clientWorkspaceId: keyClient,
      clientWorkspaceName: clientWorkspaces.find(c => c.name === keyClient)?.name,
      limit: {
        requestsPerMinute: keyRpm ? parseInt(keyRpm) : 0,
        tokensPerMinute: keyTpm ? parseInt(keyTpm) : 0,
        maxConcurrent: keyMaxConcurrent ? parseInt(keyMaxConcurrent) : 0,
      },
      allowedOrigins: keyOrigins ? keyOrigins.split(",").map(s => s.trim()) : [],
      allowedIps: keyIps ? keyIps.split(",").map(s => s.trim()) : [],
      createdAt: new Date().toISOString(),
      status: "Active",
    };
    setKeys([newKey, ...keys]);
    setShowCreateKey(false);
    setShowRevealPanel(true);
  };

  const handleRotateKey = (key: EndpointKey) => {
    setRotatingKey(key);
    setRotateGrace("24");
    setShowRotate(true);
  };

  const handleSubmitRotate = () => {
    if (rotatingKey) {
      setKeys(keys.map(k =>
        k.id === rotatingKey.id ? { ...k, status: "Rotating" as KeyStatus } : k
      ));
    }
    setShowRotate(false);
    setShowRevealPanel(true);
  };

  const handleRevokeKey = (key: EndpointKey) => {
    setRevokingKey(key);
    setShowRevoke(true);
  };

  const handleSubmitRevoke = () => {
    if (revokingKey) {
      setKeys(keys.map(k =>
        k.id === revokingKey.id ? { ...k, status: "Revoked" as KeyStatus } : k
      ));
    }
    setShowRevoke(false);
  };

  const handleToggleLogPrompts = (value: boolean) => {
    if (value && !logPrompts) {
      setShowLogConfirm(true);
    } else {
      setLogPrompts(value);
      setLimitsChanged(true);
    }
  };

  const confirmLogPrompts = () => {
    setLogPrompts(true);
    setLimitsChanged(true);
    setShowLogConfirm(false);
  };

  // Calculate usage stats
  const totalRequests = endpointUsage24h.reduce((sum, p) => sum + p.requests, 0);
  const totalErrors = endpointUsage24h.reduce((sum, p) => sum + p.errors, 0);
  const totalRateLimited = endpointUsage24h.reduce((sum, p) => sum + p.rateLimited, 0);
  const totalTokens = endpointUsage24h.reduce((sum, p) => sum + p.inputTokens + p.outputTokens, 0);

  const usageStats = [
    { label: "Requests", value: totalRequests.toLocaleString(), note: "24h" },
    { label: "Error rate", value: `${((totalErrors / totalRequests) * 100).toFixed(2)}%`, note: "24h" },
    { label: "Rate limited", value: totalRateLimited.toLocaleString(), note: "24h" },
    { label: "Tokens", value: `${(totalTokens / 1_000_000).toFixed(1)}M`, note: "24h" },
  ];

  const tabs: { value: TabValue; label: string }[] = [
    { value: "access", label: "Access" },
    { value: "keys", label: "Keys" },
    { value: "limits", label: "Limits" },
    { value: "usage", label: "Usage" },
  ];

  const pythonExample = `from openai import OpenAI

client = OpenAI(
    api_key="$REVAMAK_KEY",
    base_url="${endpointAccess.baseUrl}"
)

response = client.chat.completions.create(
    model="${endpointAccess.modelName}",
    messages=[{"role": "user", "content": "My invoice is wrong"}]
)
print(response.choices[0].message.content)`;

  const tsExample = `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.REVAMAK_KEY,
  baseURL: "${endpointAccess.baseUrl}",
});

const response = await client.chat.completions.create({
  model: "${endpointAccess.modelName}",
  messages: [{ role: "user", content: "My invoice is wrong" }],
});
console.log(response.choices[0].message.content);`;

  return (
    <AppShell
      section="OPERATE · ENDPOINTS"
      title={endpointName}
      action={{ label: "Create key", icon: Plus, onClick: handleCreateKey }}
    >
      <div className="space-y-6">
        {/* Header info */}
        <div className="flex items-center gap-3">
          <Badge tone="healthy">Healthy</Badge>
          <span className="text-body text-muted">fp8 + spec · L40S</span>
          <a href="/deployments" className="text-body text-ember-text hover:underline ml-auto">
            View deployment
          </a>
        </div>

        {/* Tabs */}
        <SegmentedControl
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* Access Tab */}
        {activeTab === "access" && (
          <div className="space-y-6">
            <Card>
              <SectionHeader title="Base URL" />
              <CodeBlock code={endpointAccess.baseUrl} />
            </Card>

            <Card>
              <SectionHeader
                title="Model name"
                subtitle={endpointAccess.modelName}
              />
              <div className="flex gap-2">
                {endpointAccess.apis.map(api => (
                  <Badge key={api} tone="neutral">{api}</Badge>
                ))}
              </div>
            </Card>

            <Card>
              <SectionHeader title="Example request" />
              <div className="space-y-4">
                <div>
                  <p className="text-label-mono text-muted mb-2">CURL</p>
                  <CodeBlock code={endpointAccess.curlExample} />
                </div>
                <div>
                  <p className="text-label-mono text-muted mb-2">PYTHON</p>
                  <CodeBlock code={pythonExample} />
                </div>
                <div>
                  <p className="text-label-mono text-muted mb-2">TYPESCRIPT</p>
                  <CodeBlock code={tsExample} />
                </div>
              </div>
            </Card>

            <p className="text-body-small text-muted">
              Prompts and completions aren't stored unless you turn on logging in Limits.
            </p>
          </div>
        )}

        {/* Keys Tab */}
        {activeTab === "keys" && (
          <Card>
            <SectionHeader
              title="API keys"
              trailing={<Button variant="primary" icon={Plus} onClick={handleCreateKey}>Create key</Button>}
            />

            {keys.length === 0 ? (
              <EmptyState
                icon={Plus}
                title="No keys yet"
                description="Create one to call this endpoint from your app."
                action={{ label: "Create key", icon: Plus, onClick: handleCreateKey }}
              />
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      { key: "name", header: "Name", className: "w-1/5" },
                      { key: "masked", header: "Key", render: (item) => (
                        <code className="text-code text-muted">{item.masked}</code>
                      )},
                      { key: "client", header: "Client", render: (item) => (
                        item.clientWorkspaceName || "—"
                      )},
                      { key: "limit", header: "Limit", render: (item) => (
                        item.limit.requestsPerMinute > 0
                          ? `${item.limit.requestsPerMinute} rpm · ${(item.limit.tokensPerMinute / 1000)}k tpm`
                          : "Default"
                      )},
                      { key: "lastUsedAt", header: "Last used", render: (item) => (
                        item.lastUsedAt ? formatRelativeTime(item.lastUsedAt) : "Never"
                      )},
                      { key: "status", header: "Status", render: (item) => (
                        <Badge tone={statusTone[item.status]}>{item.status}</Badge>
                      )},
                      { key: "actions", header: "", render: (item) => (
                        item.status === "Active" || item.status === "Rotating" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRotateKey(item)}
                              className="text-body-small text-muted hover:text-ink"
                              title="Rotate"
                            >
                              <RefreshCw size={16} />
                            </button>
                            <button
                              onClick={() => handleRevokeKey(item)}
                              className="text-body-small text-ember-text hover:text-ember"
                              title="Revoke"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ) : null
                      )},
                    ]}
                    data={keys}
                    keyField="id"
                  />
                </div>

                {/* Mobile list */}
                <div className="md:hidden">
                  <ListRowGroup>
                    {keys.map(key => (
                      <ListRow
                        key={key.id}
                        title={key.name}
                        meta={`${key.masked} · ${key.clientWorkspaceName || "No client"}`}
                        trailing={<Badge tone={statusTone[key.status]}>{key.status}</Badge>}
                      />
                    ))}
                  </ListRowGroup>
                </div>
              </>
            )}
          </Card>
        )}

        {/* Limits Tab */}
        {activeTab === "limits" && (
          <div className="space-y-6">
            <Card>
              <SectionHeader title="Default limits" />
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-line">
                  <span className="text-body text-muted">Requests per minute</span>
                  <span className="text-body text-ink">{endpointAccess.defaultLimit.requestsPerMinute}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-line">
                  <span className="text-body text-muted">Tokens per minute</span>
                  <span className="text-body text-ink">{endpointAccess.defaultLimit.tokensPerMinute.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-body text-muted">Max concurrent</span>
                  <span className="text-body text-ink">{endpointAccess.defaultLimit.maxConcurrent}</span>
                </div>
              </div>
            </Card>

            <Card>
              <SectionHeader title="Token limits" />
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-line">
                  <span className="text-body text-muted">Max input tokens</span>
                  <span className="text-body text-ink">{endpointAccess.maxInputTokens.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-body text-muted">Max output tokens</span>
                  <span className="text-body text-ink">{endpointAccess.maxOutputTokens.toLocaleString()}</span>
                </div>
              </div>
            </Card>

            <Card>
              <SectionHeader title="Logging" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-body-strong text-ink">Log prompts and completions</p>
                  <p className="text-body-small text-muted">Stored for 30 days and visible to workspace admins</p>
                </div>
                <Toggle checked={logPrompts} onChange={handleToggleLogPrompts} />
              </div>
            </Card>

            {limitsChanged && (
              <div className="sticky bottom-4 flex gap-3 justify-end">
                <Button variant="secondary" onClick={() => setLimitsChanged(false)}>Discard</Button>
                <Button variant="primary" onClick={() => setLimitsChanged(false)}>Save</Button>
              </div>
            )}
          </div>
        )}

        {/* Usage Tab */}
        {activeTab === "usage" && (
          <div className="space-y-6">
            <div className="flex gap-4 items-center">
              <SegmentedControl
                options={[
                  { value: "24h" as const, label: "24 h" },
                  { value: "7d" as const, label: "7 d" },
                ]}
                value={usageRange}
                onChange={setUsageRange}
              />
              <select
                value={usageKey}
                onChange={(e) => setUsageKey(e.target.value)}
                className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="all">All keys</option>
                {keys.filter(k => k.status === "Active").map(k => (
                  <option key={k.id} value={k.id}>{k.name}</option>
                ))}
              </select>
            </div>

            <StatGrid stats={usageStats} />

            <Card>
              <SectionHeader title="Requests" subtitle="Total requests over time" />
              <div className="h-48 flex items-center justify-center text-muted">
                Chart placeholder
              </div>
            </Card>

            <Card>
              <SectionHeader title="Tokens" subtitle="Input and output tokens" />
              <div className="h-48 flex items-center justify-center text-muted">
                Chart placeholder
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Create Key Modal */}
      <Modal
        open={showCreateKey && !showRevealPanel}
        onClose={() => setShowCreateKey(false)}
        title="Create API key"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Name</label>
            <input
              type="text"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="e.g., helpdesk-prod"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
            <p className="text-body-small text-muted mt-1">Name it after the app that will use it.</p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Client workspace (optional)</label>
            <select
              value={keyClient}
              onChange={(e) => setKeyClient(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">None</option>
              {clientWorkspaces.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
            <p className="text-body-small text-muted mt-1">Requests are billed to this client and use its adapter.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-body-small text-muted block mb-1">Requests/min</label>
              <input
                type="number"
                value={keyRpm}
                onChange={(e) => setKeyRpm(e.target.value)}
                placeholder={String(endpointAccess.defaultLimit.requestsPerMinute)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">Tokens/min</label>
              <input
                type="number"
                value={keyTpm}
                onChange={(e) => setKeyTpm(e.target.value)}
                placeholder={String(endpointAccess.defaultLimit.tokensPerMinute)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">Max concurrent</label>
              <input
                type="number"
                value={keyMaxConcurrent}
                onChange={(e) => setKeyMaxConcurrent(e.target.value)}
                placeholder={String(endpointAccess.defaultLimit.maxConcurrent)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Allowed origins (comma-separated)</label>
            <input
              type="text"
              value={keyOrigins}
              onChange={(e) => setKeyOrigins(e.target.value)}
              placeholder="https://app.example.com"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
            <p className="text-body-small text-muted mt-1">Leave empty for server-to-server use only.</p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Allowed IPs (comma-separated CIDR)</label>
            <input
              type="text"
              value={keyIps}
              onChange={(e) => setKeyIps(e.target.value)}
              placeholder="10.0.0.0/8"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Expiry</label>
            <select
              value={keyExpiry}
              onChange={(e) => setKeyExpiry(e.target.value as typeof keyExpiry)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="never">Never</option>
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="365">1 year</option>
            </select>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowCreateKey(false)}>
          <Button variant="primary" onClick={handleSubmitCreateKey} disabled={!keyName}>
            Create key
          </Button>
        </ModalFooter>
      </Modal>

      {/* Reveal Panel Modal */}
      <Modal
        open={showRevealPanel}
        onClose={() => {}}
        title="New API key"
      >
        <RevealPanel
          value={createdKeyPlaintext}
          onDone={() => {
            setShowRevealPanel(false);
            setShowCreateKey(false);
            setShowRotate(false);
          }}
        />
      </Modal>

      {/* Rotate Modal */}
      <Modal
        open={showRotate && !showRevealPanel}
        onClose={() => setShowRotate(false)}
        title="Rotate key"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Create a new key for <strong>{rotatingKey?.name}</strong>. The old key keeps working during the grace period so you can switch over.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-2">Grace period</label>
            <div className="flex gap-2">
              {["1", "24", "72", "168"].map(hours => (
                <button
                  key={hours}
                  onClick={() => setRotateGrace(hours)}
                  className={`px-4 py-2 rounded-sm text-body-small font-medium transition-colors ${
                    rotateGrace === hours
                      ? "bg-ink text-on-night"
                      : "bg-card border border-line text-ink hover:bg-panel"
                  }`}
                >
                  {hours === "1" ? "1 hour" : hours === "24" ? "24 hours" : hours === "72" ? "3 days" : "7 days"}
                </button>
              ))}
            </div>
            <p className="text-body-small text-muted mt-2">
              The old key keeps working for {rotateGrace} hours so you can switch over.
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowRotate(false)}>
          <Button variant="primary" onClick={handleSubmitRotate}>
            Rotate key
          </Button>
        </ModalFooter>
      </Modal>

      {/* Revoke Modal */}
      <Modal
        open={showRevoke}
        onClose={() => setShowRevoke(false)}
        title="Revoke key"
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            Revoke <strong>{revokingKey?.name}</strong>? Apps using it will get 401 errors straight away.
          </p>
        </div>

        <ModalFooter onCancel={() => setShowRevoke(false)}>
          <Button variant="ember" onClick={handleSubmitRevoke}>
            Revoke key
          </Button>
        </ModalFooter>
      </Modal>

      {/* Log Prompts Confirmation Modal */}
      <Modal
        open={showLogConfirm}
        onClose={() => setShowLogConfirm(false)}
        title="Enable prompt logging"
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            Prompts and completions will be stored for 30 days and visible to workspace admins. Make sure your users have agreed to this.
          </p>
        </div>

        <ModalFooter onCancel={() => setShowLogConfirm(false)}>
          <Button variant="primary" onClick={confirmLogPrompts}>
            Enable logging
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
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}
