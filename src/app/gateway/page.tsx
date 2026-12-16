"use client";

import { useState } from "react";
import { Network, Plus, Settings, AlertTriangle, CheckCircle, XCircle, ArrowRight, RefreshCw, Edit, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, Modal, ModalFooter, DataTable } from "@/components/ui";
import { gatewayStats, gatewayRoutes, providerStatuses, playgroundModels, availableEndpoints, type GatewayRoute, type ProviderStatus } from "@/lib/mock";

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  active: { icon: CheckCircle, color: "text-healthy", bg: "bg-healthy/10" },
  degraded: { icon: AlertTriangle, color: "text-ember-text", bg: "bg-ember-tint" },
  down: { icon: XCircle, color: "text-ember", bg: "bg-ember/10" },
  operational: { icon: CheckCircle, color: "text-healthy", bg: "bg-healthy/10" },
  outage: { icon: XCircle, color: "text-ember", bg: "bg-ember/10" },
};

const loadBalancingLabels: Record<string, string> = {
  "round-robin": "Round Robin",
  "least-latency": "Least Latency",
  "cost-optimized": "Cost Optimized",
};

export default function GatewayPage() {
  const [selectedRoute, setSelectedRoute] = useState<GatewayRoute | null>(null);
  const [showNewRoute, setShowNewRoute] = useState(false);
  const [showEditRoute, setShowEditRoute] = useState(false);

  const handleEditRoute = (route: GatewayRoute) => {
    setSelectedRoute(route);
    setShowEditRoute(true);
  };

  return (
    <AppShell
      section="OPERATE"
      title="Gateway"
      action={{ label: "New route", icon: Plus, onClick: () => setShowNewRoute(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={gatewayStats} />

        {/* Provider Status */}
        <Card>
          <SectionHeader
            title="Provider Status"
            subtitle="Real-time health of upstream LLM providers"
          />
          <div className="grid grid-cols-5 gap-4 p-4">
            {providerStatuses.map((provider) => {
              const config = statusConfig[provider.status];
              const StatusIcon = config.icon;
              return (
                <div key={provider.provider} className={`p-4 rounded-sm border ${provider.status === "operational" ? "border-line" : "border-amber-500"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-body-strong text-ink">{provider.provider}</span>
                    <StatusIcon size={16} className={config.color} />
                  </div>
                  <div className="space-y-1 text-body-small">
                    <div className="flex justify-between">
                      <span className="text-muted">Latency</span>
                      <span className={provider.latency > 400 ? "text-amber-600" : "text-ink"}>{provider.latency}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Error rate</span>
                      <span className={provider.errorRate > 1 ? "text-ember" : "text-ink"}>{provider.errorRate}%</span>
                    </div>
                  </div>
                  {provider.lastIncident && (
                    <p className="text-body-small text-amber-600 mt-2">{provider.lastIncident}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Routes */}
        <Card>
          <SectionHeader
            title="Routes"
            subtitle="Configure primary models and fallback chains per endpoint"
          />
          <DataTable
            keyField="id"
            columns={[
              {
                key: "endpoint",
                header: "Endpoint",
                className: "w-40",
                render: (row: GatewayRoute) => (
                  <div className="flex items-center gap-2">
                    <Network size={16} className="text-muted" />
                    <span className="text-body-strong text-ink">{row.endpoint}</span>
                  </div>
                )
              },
              {
                key: "status",
                header: "Status",
                className: "w-24",
                render: (row: GatewayRoute) => {
                  const config = statusConfig[row.status];
                  const StatusIcon = config.icon;
                  return (
                    <div className="flex items-center gap-1">
                      <StatusIcon size={14} className={config.color} />
                      <span className={`text-body-small ${config.color}`}>{row.status}</span>
                    </div>
                  );
                }
              },
              {
                key: "models",
                header: "Model Chain",
                render: (row: GatewayRoute) => (
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="px-2 py-0.5 bg-ember/10 text-ember rounded text-body-small font-medium">{row.primaryModel}</span>
                    {row.fallbackChain.map((model, i) => (
                      <span key={i} className="flex items-center gap-1">
                        <ArrowRight size={12} className="text-muted" />
                        <span className="px-2 py-0.5 bg-panel rounded text-body-small text-muted">{model}</span>
                      </span>
                    ))}
                  </div>
                )
              },
              {
                key: "loadBalancing",
                header: "Strategy",
                className: "w-32",
                render: (row: GatewayRoute) => (
                  <span className="text-body-small text-ink">{loadBalancingLabels[row.loadBalancing]}</span>
                )
              },
              {
                key: "rateLimits",
                header: "Rate Limits",
                className: "w-40",
                render: (row: GatewayRoute) => (
                  <div className="text-body-small text-muted">
                    <span>{row.rateLimits.requestsPerMin.toLocaleString()} req/min</span>
                    <br />
                    <span>{(row.rateLimits.tokensPerMin / 1000).toFixed(0)}K tok/min</span>
                  </div>
                )
              },
              {
                key: "lastFailover",
                header: "Last Failover",
                className: "w-28",
                render: (row: GatewayRoute) => (
                  <span className="text-body-small text-muted">{row.lastFailover || "Never"}</span>
                )
              },
              {
                key: "actions",
                header: "",
                className: "w-24 text-right",
                render: (row: GatewayRoute) => (
                  <div className="flex gap-2 justify-end">
                    <Button variant="secondary" size="small" icon={Edit} onClick={() => handleEditRoute(row)}>
                      Edit
                    </Button>
                  </div>
                )
              }
            ]}
            data={gatewayRoutes}
            onRowClick={(row) => setSelectedRoute(row)}
          />
        </Card>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded bg-panel">
                  <RefreshCw size={20} className="text-muted" />
                </div>
                <div>
                  <p className="text-body-strong text-ink">Force Failover</p>
                  <p className="text-body-small text-muted">Manually trigger failover for testing</p>
                </div>
              </div>
              <Button variant="secondary" fullWidth>Trigger failover</Button>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded bg-ember-tint">
                  <AlertTriangle size={20} className="text-ember-text" />
                </div>
                <div>
                  <p className="text-body-strong text-ink">Circuit Breaker</p>
                  <p className="text-body-small text-muted">Configure automatic circuit breakers</p>
                </div>
              </div>
              <Button variant="secondary" fullWidth>Configure</Button>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded bg-healthy/10">
                  <CheckCircle size={20} className="text-healthy" />
                </div>
                <div>
                  <p className="text-body-strong text-ink">Health Checks</p>
                  <p className="text-body-small text-muted">Run provider health checks</p>
                </div>
              </div>
              <Button variant="secondary" fullWidth>Run checks</Button>
            </div>
          </Card>
        </div>
      </div>

      {/* New Route Modal */}
      <Modal open={showNewRoute} onClose={() => setShowNewRoute(false)} title="Create Route">
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Endpoint</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select endpoint...</option>
              {availableEndpoints.map(ep => (
                <option key={ep} value={ep}>{ep}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Primary Model</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              {playgroundModels.map(model => (
                <option key={model.id} value={model.id}>{model.name} ({model.provider})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Fallback Chain</label>
            <p className="text-body-small text-muted mb-2">Select models in order of preference</p>
            <div className="space-y-2">
              {playgroundModels.slice(0, 3).map((model, i) => (
                <label key={model.id} className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                  <input type="checkbox" defaultChecked={i < 2} className="rounded" />
                  <span className="text-body text-ink">{model.name}</span>
                  <span className="text-body-small text-muted">({model.provider})</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Load Balancing Strategy</label>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(loadBalancingLabels).map(([key, label]) => (
                <label key={key} className="p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                  <input type="radio" name="loadBalancing" defaultChecked={key === "cost-optimized"} className="sr-only peer" />
                  <div className="peer-checked:text-ember">
                    <p className="text-body-strong text-ink">{label}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Requests per minute</label>
              <input
                type="number"
                defaultValue={1000}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Tokens per minute</label>
              <input
                type="number"
                defaultValue={500000}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
            </div>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewRoute(false)}>
          <Button variant="primary" onClick={() => setShowNewRoute(false)}>Create route</Button>
        </ModalFooter>
      </Modal>

      {/* Edit Route Modal */}
      <Modal open={showEditRoute} onClose={() => setShowEditRoute(false)} title={`Edit Route: ${selectedRoute?.endpoint}`}>
        {selectedRoute && (
          <div className="space-y-6">
            <div className="p-4 bg-panel rounded-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-small text-muted">Current Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    {(() => {
                      const config = statusConfig[selectedRoute.status];
                      const StatusIcon = config.icon;
                      return (
                        <>
                          <StatusIcon size={16} className={config.color} />
                          <span className={`text-body-strong ${config.color}`}>{selectedRoute.status}</span>
                        </>
                      );
                    })()}
                  </div>
                </div>
                {selectedRoute.lastFailover && (
                  <div className="text-right">
                    <p className="text-body-small text-muted">Last failover</p>
                    <p className="text-body text-ink">{selectedRoute.lastFailover}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">Primary Model</label>
              <select
                defaultValue={selectedRoute.primaryModel}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {playgroundModels.map(model => (
                  <option key={model.id} value={model.id}>{model.name} ({model.provider})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">Fallback Chain</label>
              <div className="space-y-2">
                {playgroundModels.map((model) => (
                  <label key={model.id} className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                    <input
                      type="checkbox"
                      defaultChecked={selectedRoute.fallbackChain.includes(model.id)}
                      className="rounded"
                    />
                    <span className="text-body text-ink">{model.name}</span>
                    <span className="text-body-small text-muted">({model.provider})</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">Load Balancing Strategy</label>
              <select
                defaultValue={selectedRoute.loadBalancing}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                {Object.entries(loadBalancingLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-body-small text-muted block mb-2">Requests per minute</label>
                <input
                  type="number"
                  defaultValue={selectedRoute.rateLimits.requestsPerMin}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
              </div>
              <div>
                <label className="text-body-small text-muted block mb-2">Tokens per minute</label>
                <input
                  type="number"
                  defaultValue={selectedRoute.rateLimits.tokensPerMin}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
              </div>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setShowEditRoute(false)}>
          <Button variant="ember" icon={Trash2}>Delete route</Button>
          <Button variant="primary" onClick={() => setShowEditRoute(false)}>Save changes</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
