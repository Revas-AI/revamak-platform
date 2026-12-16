"use client";

import { useState } from "react";
import { Plug, Plus, Settings, CheckCircle, XCircle, AlertCircle, RefreshCw, Trash2, ExternalLink, Webhook, Bell, GitBranch, BarChart3 } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, Modal, ModalFooter, DataTable } from "@/components/ui";
import { integrationHubStats, integrationConfigs, webhookConfigs, type IntegrationConfig, type WebhookConfig } from "@/lib/mock";

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  connected: { icon: CheckCircle, color: "text-healthy", bg: "bg-healthy/10" },
  disconnected: { icon: XCircle, color: "text-muted", bg: "bg-panel" },
  error: { icon: AlertCircle, color: "text-ember", bg: "bg-ember/10" },
  active: { icon: CheckCircle, color: "text-healthy", bg: "bg-healthy/10" },
  paused: { icon: AlertCircle, color: "text-ember-text", bg: "bg-ember-tint" },
};

const typeConfig: Record<string, { icon: typeof Bell; color: string; label: string }> = {
  alerting: { icon: Bell, color: "text-ember-text", label: "Alerting" },
  "ci-cd": { icon: GitBranch, color: "text-muted", label: "CI/CD" },
  observability: { icon: BarChart3, color: "text-ember-text", label: "Observability" },
  webhook: { icon: Webhook, color: "text-healthy", label: "Webhook" },
};

export default function IntegrationsPage() {
  const [activeTab, setActiveTab] = useState<"integrations" | "webhooks">("integrations");
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationConfig | null>(null);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookConfig | null>(null);
  const [showNewIntegration, setShowNewIntegration] = useState(false);
  const [showNewWebhook, setShowNewWebhook] = useState(false);

  return (
    <AppShell
      section="OPERATE"
      title="Integrations"
      action={{
        label: activeTab === "integrations" ? "Add integration" : "Add webhook",
        icon: Plus,
        onClick: () => activeTab === "integrations" ? setShowNewIntegration(true) : setShowNewWebhook(true)
      }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={integrationHubStats} />

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === "integrations" ? "primary" : "secondary"}
            icon={Plug}
            onClick={() => setActiveTab("integrations")}
          >
            Integrations ({integrationConfigs.length})
          </Button>
          <Button
            variant={activeTab === "webhooks" ? "primary" : "secondary"}
            icon={Webhook}
            onClick={() => setActiveTab("webhooks")}
          >
            Webhooks ({webhookConfigs.length})
          </Button>
        </div>

        {/* Integrations */}
        {activeTab === "integrations" && (
          <div className="grid grid-cols-2 gap-4">
            {integrationConfigs.map((integration) => {
              const statusCfg = statusConfig[integration.status];
              const typeCfg = typeConfig[integration.type];
              const StatusIcon = statusCfg.icon;
              const TypeIcon = typeCfg.icon;

              return (
                <Card
                  key={integration.id}
                  className="cursor-pointer hover:bg-panel/50 transition-colors"
                  onClick={() => setSelectedIntegration(integration)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-panel flex items-center justify-center">
                          <TypeIcon size={20} className={typeCfg.color} />
                        </div>
                        <div>
                          <p className="text-body-strong text-ink">{integration.name}</p>
                          <p className="text-body-small text-muted">{typeCfg.label}</p>
                        </div>
                      </div>
                      <div className={`flex items-center gap-1 px-2 py-0.5 rounded ${statusCfg.bg}`}>
                        <StatusIcon size={12} className={statusCfg.color} />
                        <span className={`text-body-small ${statusCfg.color}`}>{integration.status}</span>
                      </div>
                    </div>

                    {integration.lastSync && (
                      <p className="text-body-small text-muted">Last sync: {integration.lastSync}</p>
                    )}

                    <div className="flex gap-2 mt-3">
                      <Button variant="secondary" size="small" icon={Settings}>Configure</Button>
                      {integration.status === "connected" && (
                        <Button variant="secondary" size="small" icon={RefreshCw}>Sync</Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}

            {/* Add new integration card */}
            <Card
              className="cursor-pointer hover:bg-panel/50 transition-colors border-dashed"
              onClick={() => setShowNewIntegration(true)}
            >
              <div className="p-4 h-full flex items-center justify-center">
                <div className="text-center">
                  <Plus size={32} className="mx-auto text-muted mb-2" />
                  <p className="text-body text-muted">Add integration</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Webhooks */}
        {activeTab === "webhooks" && (
          <Card>
            <SectionHeader
              title="Webhooks"
              subtitle="Custom HTTP endpoints for event notifications"
            />
            <DataTable
              keyField="id"
              columns={[
                {
                  key: "name",
                  header: "Name",
                  className: "w-48",
                  render: (row: WebhookConfig) => (
                    <span className="text-body-strong text-ink">{row.name}</span>
                  )
                },
                {
                  key: "url",
                  header: "URL",
                  render: (row: WebhookConfig) => (
                    <span className="text-body-small text-muted font-mono truncate block max-w-[300px]" title={row.url}>
                      {row.url}
                    </span>
                  )
                },
                {
                  key: "events",
                  header: "Events",
                  className: "w-48",
                  render: (row: WebhookConfig) => (
                    <div className="flex gap-1 flex-wrap">
                      {row.events.slice(0, 2).map((event, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-panel rounded text-label-mono text-muted">{event}</span>
                      ))}
                      {row.events.length > 2 && (
                        <span className="text-body-small text-muted">+{row.events.length - 2}</span>
                      )}
                    </div>
                  )
                },
                {
                  key: "status",
                  header: "Status",
                  className: "w-24",
                  render: (row: WebhookConfig) => {
                    const cfg = statusConfig[row.status];
                    const StatusIcon = cfg.icon;
                    return (
                      <div className={`flex items-center gap-1 px-2 py-0.5 rounded w-fit ${cfg.bg}`}>
                        <StatusIcon size={12} className={cfg.color} />
                        <span className={`text-body-small ${cfg.color}`}>{row.status}</span>
                      </div>
                    );
                  }
                },
                {
                  key: "successRate",
                  header: "Success",
                  className: "w-24 text-right",
                  render: (row: WebhookConfig) => (
                    <span className={`text-number-medium ${row.successRate < 95 ? "text-amber-600" : "text-ink"}`}>
                      {row.successRate}%
                    </span>
                  )
                },
                {
                  key: "lastTriggered",
                  header: "Last Triggered",
                  className: "w-32",
                  render: (row: WebhookConfig) => (
                    <span className="text-body-small text-muted">{row.lastTriggered || "Never"}</span>
                  )
                },
                {
                  key: "actions",
                  header: "",
                  className: "w-24 text-right",
                  render: (row: WebhookConfig) => (
                    <Button variant="secondary" size="small" icon={Settings} onClick={() => setSelectedWebhook(row)}>
                      Edit
                    </Button>
                  )
                }
              ]}
              data={webhookConfigs}
              onRowClick={(row) => setSelectedWebhook(row)}
            />
          </Card>
        )}

        {/* Available integrations */}
        {activeTab === "integrations" && (
          <Card>
            <SectionHeader
              title="Available Integrations"
              subtitle="Connect more tools to your workflow"
            />
            <div className="grid grid-cols-4 gap-4 p-4">
              {[
                { name: "Sentry", type: "observability" },
                { name: "New Relic", type: "observability" },
                { name: "CircleCI", type: "ci-cd" },
                { name: "GitLab CI", type: "ci-cd" },
                { name: "Opsgenie", type: "alerting" },
                { name: "Microsoft Teams", type: "alerting" },
                { name: "Prometheus", type: "observability" },
                { name: "Splunk", type: "observability" },
              ].map((item) => {
                const typeCfg = typeConfig[item.type];
                const TypeIcon = typeCfg.icon;
                return (
                  <div
                    key={item.name}
                    className="p-4 border border-line rounded-sm hover:bg-panel cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-panel flex items-center justify-center">
                        <TypeIcon size={16} className={typeCfg.color} />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">{item.name}</p>
                        <p className="text-body-small text-muted">{typeCfg.label}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>

      {/* Integration Detail Modal */}
      <Modal
        open={!!selectedIntegration}
        onClose={() => setSelectedIntegration(null)}
        title={selectedIntegration?.name || "Integration"}
      >
        {selectedIntegration && (
          <div className="space-y-6">
            {/* Status */}
            <div className="flex items-center justify-between p-4 bg-panel rounded-sm">
              <div className="flex items-center gap-3">
                {(() => {
                  const cfg = statusConfig[selectedIntegration.status];
                  const StatusIcon = cfg.icon;
                  return (
                    <>
                      <StatusIcon size={20} className={cfg.color} />
                      <div>
                        <p className="text-body-strong text-ink capitalize">{selectedIntegration.status}</p>
                        {selectedIntegration.lastSync && (
                          <p className="text-body-small text-muted">Last sync: {selectedIntegration.lastSync}</p>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
              {selectedIntegration.status === "error" && (
                <Button variant="secondary" size="small" icon={RefreshCw}>Retry</Button>
              )}
            </div>

            {/* Configuration */}
            <div>
              <p className="text-label-mono text-muted mb-3">CONFIGURATION</p>
              <div className="space-y-3">
                {Object.entries(selectedIntegration.config).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-panel rounded-sm">
                    <span className="text-body-small text-muted capitalize">{key.replace(/_/g, " ")}</span>
                    <span className="text-body text-ink font-mono">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Event subscriptions */}
            <div>
              <p className="text-label-mono text-muted mb-3">SUBSCRIBED EVENTS</p>
              <div className="space-y-2">
                {["prompt.deployed", "incident.created", "quality.degraded", "config.changed"].map(event => (
                  <label key={event} className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                    <input type="checkbox" defaultChecked={event !== "config.changed"} className="rounded" />
                    <span className="text-body text-ink">{event}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedIntegration(null)}>
          <Button variant="ember" icon={Trash2}>Disconnect</Button>
          <Button variant="secondary" icon={ExternalLink}>Open in {selectedIntegration?.name}</Button>
          <Button variant="primary" onClick={() => setSelectedIntegration(null)}>Save</Button>
        </ModalFooter>
      </Modal>

      {/* Webhook Detail Modal */}
      <Modal
        open={!!selectedWebhook}
        onClose={() => setSelectedWebhook(null)}
        title={selectedWebhook?.name || "Webhook"}
      >
        {selectedWebhook && (
          <div className="space-y-6">
            <div>
              <label className="text-body-small text-muted block mb-2">Name</label>
              <input
                type="text"
                defaultValue={selectedWebhook.name}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">URL</label>
              <input
                type="url"
                defaultValue={selectedWebhook.url}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink font-mono"
              />
            </div>

            <div>
              <p className="text-label-mono text-muted mb-3">EVENTS</p>
              <div className="space-y-2">
                {["prompt.deployed", "prompt.updated", "config.changed", "quality.degraded", "quality.recovered", "incident.created", "cost.threshold.exceeded"].map(event => (
                  <label key={event} className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                    <input type="checkbox" defaultChecked={selectedWebhook.events.includes(event)} className="rounded" />
                    <span className="text-body text-ink">{event}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-label-mono text-muted mb-2">STATUS</p>
              <div className="flex gap-3">
                <label className="flex items-center gap-2">
                  <input type="radio" name="status" defaultChecked={selectedWebhook.status === "active"} />
                  <span className="text-body text-ink">Active</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="status" defaultChecked={selectedWebhook.status === "paused"} />
                  <span className="text-body text-ink">Paused</span>
                </label>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-small text-muted">Success rate</p>
                <p className="text-number-medium text-ink">{selectedWebhook.successRate}%</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Last triggered</p>
                <p className="text-body text-ink">{selectedWebhook.lastTriggered || "Never"}</p>
              </div>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedWebhook(null)}>
          <Button variant="ember" icon={Trash2}>Delete</Button>
          <Button variant="secondary">Test webhook</Button>
          <Button variant="primary" onClick={() => setSelectedWebhook(null)}>Save</Button>
        </ModalFooter>
      </Modal>

      {/* New Integration Modal */}
      <Modal open={showNewIntegration} onClose={() => setShowNewIntegration(false)} title="Add Integration">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(typeConfig).filter(([k]) => k !== "webhook").map(([type, cfg]) => {
              const TypeIcon = cfg.icon;
              return (
                <label key={type} className="p-4 border border-line rounded-sm cursor-pointer hover:bg-panel">
                  <input type="radio" name="integrationType" className="sr-only peer" />
                  <div className="flex items-center gap-3 peer-checked:text-ember">
                    <TypeIcon size={24} className={cfg.color} />
                    <div>
                      <p className="text-body-strong text-ink">{cfg.label}</p>
                      <p className="text-body-small text-muted">
                        {type === "alerting" ? "Slack, PagerDuty, etc." : type === "ci-cd" ? "GitHub Actions, Jenkins" : "Datadog, Grafana, etc."}
                      </p>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Service</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select service...</option>
              <option value="slack">Slack</option>
              <option value="pagerduty">PagerDuty</option>
              <option value="datadog">Datadog</option>
              <option value="github">GitHub Actions</option>
            </select>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewIntegration(false)}>
          <Button variant="primary" onClick={() => setShowNewIntegration(false)}>Connect</Button>
        </ModalFooter>
      </Modal>

      {/* New Webhook Modal */}
      <Modal open={showNewWebhook} onClose={() => setShowNewWebhook(false)} title="Create Webhook">
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Name</label>
            <input
              type="text"
              placeholder="e.g., Quality alert handler"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">URL</label>
            <input
              type="url"
              placeholder="https://api.example.com/webhooks/..."
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink font-mono"
            />
          </div>

          <div>
            <p className="text-label-mono text-muted mb-3">SUBSCRIBE TO EVENTS</p>
            <div className="space-y-2">
              {["prompt.deployed", "prompt.updated", "config.changed", "quality.degraded", "quality.recovered", "incident.created", "cost.threshold.exceeded"].map(event => (
                <label key={event} className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                  <input type="checkbox" className="rounded" />
                  <span className="text-body text-ink">{event}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Secret (optional)</label>
            <input
              type="password"
              placeholder="Webhook signing secret"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink font-mono"
            />
            <p className="text-body-small text-muted mt-1">Used to sign payloads for verification</p>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewWebhook(false)}>
          <Button variant="primary" onClick={() => setShowNewWebhook(false)}>Create webhook</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
