"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Server, Cloud, Wifi, WifiOff, Check, AlertTriangle, X, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, ModalStepper, EmptyState
} from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import {
  environments, engagements,
  type Environment, type EnvironmentKind, type EnvironmentStatus, type ReadinessResult
} from "@/lib/mock";

const kindLabel: Record<EnvironmentKind, string> = {
  client_cloud: "Client cloud",
  on_prem: "On-prem",
  air_gapped: "Air-gapped",
};

const kindIcon: Record<EnvironmentKind, React.ElementType> = {
  client_cloud: Cloud,
  on_prem: Server,
  air_gapped: WifiOff,
};

const statusTone: Record<EnvironmentStatus, "healthy" | "neutral" | "alert"> = {
  planning: "neutral",
  installing: "neutral",
  ready: "healthy",
  degraded: "alert",
};

const readinessTone: Record<ReadinessResult, "healthy" | "neutral" | "alert"> = {
  none: "neutral",
  pass: "healthy",
  warn: "neutral",
  fail: "alert",
};

export default function EnvironmentsPage() {
  const router = useRouter();
  const isEmpty = useShowEmpty();

  const [showNewEnvironment, setShowNewEnvironment] = useState(false);
  const [step, setStep] = useState(1);

  // Form state
  const [envKind, setEnvKind] = useState<EnvironmentKind | null>(null);
  const [envName, setEnvName] = useState("");
  const [envEngagement, setEnvEngagement] = useState("");
  const [cloudProvider, setCloudProvider] = useState("");

  // Client-side date
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleNewEnvironment = () => {
    setShowNewEnvironment(true);
    setStep(1);
    setEnvKind(null);
    setEnvName("");
    setEnvEngagement("");
    setCloudProvider("");
  };

  const handleCreate = () => {
    console.log("Creating environment:", { kind: envKind, name: envName, engagement: envEngagement });
    setShowNewEnvironment(false);
  };

  // Enrich environments with engagement data
  const enrichedEnvironments = environments.map(env => {
    const engagement = engagements.find(e => e.id === env.engagementId);
    return { ...env, clientName: engagement?.clientName || "—" };
  });

  if (isEmpty) {
    return (
      <AppShell
        section="FDE"
        title="Environments"
        action={{ label: "New environment", icon: Plus, onClick: handleNewEnvironment }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Server}
            title="No environments yet"
            description="Install Revamak in client cloud accounts, on-prem servers, or air-gapped networks."
            action={{
              label: "New environment",
              icon: Plus,
              onClick: handleNewEnvironment,
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="FDE"
      title="Environments"
      action={{ label: "New environment", icon: Plus, onClick: handleNewEnvironment }}
    >
      <div className="space-y-6">
        <Card>
          <SectionHeader title="Client environments" subtitle="Deployment locations for client workloads" />

          {/* Desktop table */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                {
                  key: "name",
                  header: "Environment",
                  className: "w-1/4",
                  render: (item) => {
                    const Icon = kindIcon[item.kind];
                    return (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-sm bg-panel flex items-center justify-center">
                          <Icon size={16} className="text-muted" />
                        </div>
                        <div>
                          <p className="text-body-strong text-ink">{item.name}</p>
                          <Badge tone="neutral">{kindLabel[item.kind]}</Badge>
                        </div>
                      </div>
                    );
                  },
                },
                {
                  key: "client",
                  header: "Client",
                  render: (item) => <span className="text-body text-muted">{item.clientName}</span>,
                },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={statusTone[item.status]}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Badge>
                  ),
                },
                {
                  key: "readiness",
                  header: "Last readiness",
                  render: (item) => {
                    if (item.lastReadiness === "none") {
                      return <span className="text-body text-muted">—</span>;
                    }
                    return (
                      <div className="flex items-center gap-2">
                        <Badge tone={readinessTone[item.lastReadiness]}>
                          {item.lastReadiness === "pass" ? "Pass" : item.lastReadiness === "warn" ? "Warn" : "Fail"}
                        </Badge>
                        {item.lastReadinessAt && (
                          <span className="text-body-small text-muted">{formatRelativeTime(item.lastReadinessAt)}</span>
                        )}
                      </div>
                    );
                  },
                },
                {
                  key: "action",
                  header: "",
                  render: (item) => (
                    <button
                      onClick={() => router.push(`/environments/${item.id}`)}
                      className="text-muted hover:text-ink"
                    >
                      <ChevronRight size={16} />
                    </button>
                  ),
                },
              ]}
              data={enrichedEnvironments}
              keyField="id"
            />
          </div>

          {/* Mobile list */}
          <div className="md:hidden">
            <ListRowGroup>
              {enrichedEnvironments.map((env) => {
                const Icon = kindIcon[env.kind];
                return (
                  <ListRow
                    key={env.id}
                    title={env.name}
                    meta={`${env.clientName} · ${kindLabel[env.kind]}`}
                    leading={
                      <div className="w-10 h-10 rounded-sm bg-panel flex items-center justify-center">
                        <Icon size={18} className="text-muted" />
                      </div>
                    }
                    trailing={<Badge tone={statusTone[env.status]}>{env.status}</Badge>}
                    onClick={() => router.push(`/environments/${env.id}`)}
                  />
                );
              })}
            </ListRowGroup>
          </div>
        </Card>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-healthy-tint flex items-center justify-center">
                <Check size={20} className="text-healthy" />
              </div>
              <div>
                <p className="text-heading-section text-ink">
                  {environments.filter(e => e.status === "ready").length}
                </p>
                <p className="text-body-small text-muted">Ready</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-panel flex items-center justify-center">
                <Server size={20} className="text-muted" />
              </div>
              <div>
                <p className="text-heading-section text-ink">
                  {environments.filter(e => e.status === "planning" || e.status === "installing").length}
                </p>
                <p className="text-body-small text-muted">Setting up</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-ember-tint flex items-center justify-center">
                <AlertTriangle size={20} className="text-ember-text" />
              </div>
              <div>
                <p className="text-heading-section text-ink">
                  {environments.filter(e => e.status === "degraded").length}
                </p>
                <p className="text-body-small text-muted">Degraded</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* New Environment Modal */}
      <Modal
        open={showNewEnvironment}
        onClose={() => setShowNewEnvironment(false)}
        title="New environment"
      >
        <ModalStepper
          steps={3}
          current={step}
        />

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose where you'll deploy the client's workloads.
            </p>

            <div className="space-y-3">
              <button
                onClick={() => { setEnvKind("client_cloud"); setStep(2); }}
                className={`w-full p-4 rounded-sm border text-left transition-all ${
                  envKind === "client_cloud" ? "border-ember bg-ember-tint" : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Cloud size={20} className="text-ink mt-0.5" />
                  <div>
                    <p className="text-body-strong text-ink">Client cloud</p>
                    <p className="text-body-small text-muted">Agent in their AWS, GCP or Azure account. Outbound connection only.</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => { setEnvKind("on_prem"); setStep(2); }}
                className={`w-full p-4 rounded-sm border text-left transition-all ${
                  envKind === "on_prem" ? "border-ember bg-ember-tint" : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Server size={20} className="text-ink mt-0.5" />
                  <div>
                    <p className="text-body-strong text-ink">On-prem</p>
                    <p className="text-body-small text-muted">Agent on their GPU servers or Kubernetes. Outbound only, through their proxy if needed.</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => { setEnvKind("air_gapped"); setStep(2); }}
                className={`w-full p-4 rounded-sm border text-left transition-all ${
                  envKind === "air_gapped" ? "border-ember bg-ember-tint" : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-start gap-3">
                  <WifiOff size={20} className="text-ink mt-0.5" />
                  <div>
                    <p className="text-body-strong text-ink">Air-gapped</p>
                    <p className="text-body-small text-muted">Everything inside their network. Nothing connects out; you move signed bundles in and results out.</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {envKind === "client_cloud" && (
              <>
                <div>
                  <label className="text-body-small text-muted block mb-1">Cloud provider</label>
                  <select
                    value={cloudProvider}
                    onChange={(e) => setCloudProvider(e.target.value)}
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="">Select...</option>
                    <option value="aws">AWS</option>
                    <option value="gcp">Google Cloud</option>
                    <option value="azure">Azure</option>
                  </select>
                </div>

                <div>
                  <label className="text-body-small text-muted block mb-1">Infrastructure</label>
                  <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                    <option value="">Select...</option>
                    <option value="k8s">Kubernetes (EKS / GKE / AKS)</option>
                    <option value="vms">VMs with GPUs</option>
                  </select>
                </div>
              </>
            )}

            {envKind === "on_prem" && (
              <>
                <div>
                  <label className="text-body-small text-muted block mb-1">Infrastructure</label>
                  <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                    <option value="">Select...</option>
                    <option value="k8s">Kubernetes</option>
                    <option value="bare">Bare metal / VMs</option>
                  </select>
                </div>

                <div>
                  <label className="text-body-small text-muted block mb-1">Proxy</label>
                  <input
                    type="text"
                    placeholder="e.g., http://proxy.client.local:8080"
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                  <p className="text-body-small text-muted mt-1">Leave empty if no proxy is needed</p>
                </div>
              </>
            )}

            {envKind === "air_gapped" && (
              <>
                <div>
                  <label className="text-body-small text-muted block mb-1">GPU types</label>
                  <input
                    type="text"
                    placeholder="e.g., L40S, A100"
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label className="text-body-small text-muted block mb-1">Identity provider</label>
                  <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                    <option value="">Select...</option>
                    <option value="ldap">LDAP / Active Directory</option>
                    <option value="oidc">OIDC (Keycloak, etc.)</option>
                    <option value="local">Local users only</option>
                  </select>
                </div>
              </>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="text-body-small text-muted block mb-1">Environment name</label>
              <input
                type="text"
                value={envName}
                onChange={(e) => setEnvName(e.target.value)}
                placeholder="e.g., Ashanti Microfinance · Kumasi DC"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Engagement</label>
              <select
                value={envEngagement}
                onChange={(e) => setEnvEngagement(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select...</option>
                {engagements.map((eng) => (
                  <option key={eng.id} value={eng.id}>{eng.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <ModalFooter
          onCancel={() => setShowNewEnvironment(false)}
        >
          {step > 1 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button
              variant="primary"
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && !envKind}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={handleCreate}
              disabled={!envName}
            >
              Create plan
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
