"use client";

import { useState } from "react";
import { Plus, ArrowRight, Undo2, BookOpen, Server, Check } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, StatGrid, Badge, Button, ListRow, ListRowGroup, DataTable, MetricTileGrid, RolloutStepper, EmptyState, Modal, ModalFooter, ModalStepper, Toggle, Drawer } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { deploymentStats, activeRollout, targets, deployments, sweepResults, recipes } from "@/lib/mock";

// Mock audit log data
const auditLogEntries = [
  { id: "1", action: "Promoted to 100%", endpoint: "support-classifier", user: "ama@northwind.ai", time: "2 hours ago" },
  { id: "2", action: "Started canary rollout", endpoint: "support-classifier", user: "ama@northwind.ai", time: "4 hours ago" },
  { id: "3", action: "Rolled back", endpoint: "doc-extractor", user: "kwame@northwind.ai", time: "Yesterday" },
  { id: "4", action: "Created deployment", endpoint: "doc-extractor", user: "kwame@northwind.ai", time: "Yesterday" },
  { id: "5", action: "Promoted to 100%", endpoint: "clinic-triage", user: "ama@northwind.ai", time: "Nov 15" },
  { id: "6", action: "Started canary rollout", endpoint: "clinic-triage", user: "ama@northwind.ai", time: "Nov 15" },
  { id: "7", action: "Created deployment", endpoint: "clinic-triage", user: "ama@northwind.ai", time: "Nov 14" },
];

export default function DeploymentsPage() {
  const isEmpty = useShowEmpty();

  // New Deployment modal state
  const [showNewDeployment, setShowNewDeployment] = useState(false);
  const [deployStep, setDeployStep] = useState(1);
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [rolloutSteps, setRolloutSteps] = useState(["10%", "50%", "100%"]);
  const [autoRollback, setAutoRollback] = useState(true);
  const [pauseBefore100, setPauseBefore100] = useState(false);

  const passedConfigs = sweepResults.filter(r => r.status.tone === "healthy" || r.status.tone === "promoted");
  const availableTargets = targets.filter(t => t.status.tone === "healthy");

  const handleNewDeployment = () => {
    setShowNewDeployment(true);
    setDeployStep(1);
    setSelectedConfig(null);
    setSelectedTarget(null);
  };

  const handleCloseModal = () => {
    setShowNewDeployment(false);
  };

  const handleNextStep = () => {
    if (deployStep < 4) {
      setDeployStep(deployStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (deployStep > 1) {
      setDeployStep(deployStep - 1);
    }
  };

  const handleStartRollout = () => {
    console.log("Starting rollout:", { selectedConfig, selectedTarget, rolloutSteps, autoRollback });
    setShowNewDeployment(false);
  };

  // Promote to 100% modal state
  const [showPromote100, setShowPromote100] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);

  const handlePromoteTo100 = () => {
    setShowPromote100(true);
  };

  const handleConfirmPromote100 = async () => {
    setIsPromoting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Promoted to 100%:", activeRollout.endpoint);
    setIsPromoting(false);
    setShowPromote100(false);
  };

  // Roll back modal state
  const [showRollback, setShowRollback] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);

  const handleRollback = () => {
    setShowRollback(true);
  };

  const handleConfirmRollback = async () => {
    setIsRollingBack(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Rolled back:", activeRollout.endpoint);
    setIsRollingBack(false);
    setShowRollback(false);
  };

  // Audit log drawer state
  const [showAuditLog, setShowAuditLog] = useState(false);

  if (isEmpty) {
    return (
      <AppShell
        section="OPERATE"
        title="Deployments"
        action={{ label: "New deployment", icon: Plus, onClick: handleNewDeployment }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Server}
            title="No deployments yet"
            description="Deploy your optimized configs to production with safe, gradual rollouts. Connect a target environment to get started."
            action={{
              label: "Add deployment target",
              icon: Plus,
            }}
            secondaryAction={{
              label: "Learn about rollouts",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPERATE"
      title="Deployments"
      action={{ label: "New deployment", icon: Plus, onClick: handleNewDeployment }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={deploymentStats} />

        {/* Rollout + Targets */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 xl:gap-6">
          {/* Active rollout */}
          <Card>
            <SectionHeader
              title={`Rollout · ${activeRollout.endpoint}`}
              subtitle={activeRollout.change}
              trailing={<Badge tone="promoted">Canary 50%</Badge>}
            />

            {/* Stepper */}
            <div className="py-4">
              <RolloutStepper
                steps={activeRollout.steps}
                current={activeRollout.current}
                shortLabels={["Gate", "10%", "50%", "100%"]}
              />
            </div>

            {/* Metrics */}
            <MetricTileGrid
              metrics={activeRollout.metrics.map((m) => ({
                label: m.label,
                value: m.value,
                compare: m.compare,
                hot: m.hot,
              }))}
            />

            {/* Footer */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
              <p className="text-body-small text-muted">{activeRollout.note}</p>
              <div className="flex flex-col md:flex-row gap-2">
                <Button variant="ember" icon={ArrowRight} fullWidth className="md:w-auto md:order-2" onClick={handlePromoteTo100}>
                  Promote to 100%
                </Button>
                <Button variant="secondary" icon={Undo2} fullWidth className="md:w-auto md:order-1" onClick={handleRollback}>
                  Roll back
                </Button>
              </div>
            </div>
          </Card>

          {/* Targets */}
          <Card>
            <SectionHeader
              title="Targets"
              subtitle="Where specs can deploy"
            />
            <ListRowGroup>
              {targets.map((target) => (
                <ListRow
                  key={target.title}
                  title={target.title}
                  meta={target.meta}
                  trailing={<Badge tone={target.status.tone}>{target.status.label}</Badge>}
                />
              ))}
            </ListRowGroup>
            <Button variant="secondary" icon={Plus} fullWidth>
              Add target
            </Button>
          </Card>
        </div>

        {/* Deployments table */}
        <Card>
          <SectionHeader
            title="Deployments"
            subtitle="Each deployment points at a gated, versioned spec"
            trailing={
              <Button variant="secondary" icon={BookOpen} onClick={() => setShowAuditLog(true)}>
                Audit log
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "endpoint", header: "Endpoint", className: "w-1/5" },
                { key: "config", header: "Config" },
                { key: "target", header: "Target" },
                { key: "traffic", header: "Traffic" },
                { key: "updated", header: "Updated", className: "hidden lg:table-cell" },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  ),
                },
              ]}
              data={deployments}
              keyField="endpoint"
              onRowClick={(item) => window.location.href = `/endpoints/${item.endpoint}`}
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {deployments.map((dep, i) => (
                <ListRow
                  key={`${dep.endpoint}-${i}`}
                  title={dep.endpoint}
                  meta={`${dep.config} · ${dep.target} · ${dep.traffic}`}
                  onClick={() => window.location.href = `/endpoints/${dep.endpoint}`}
                  trailing={<Badge tone={dep.status.tone}>{dep.status.label}</Badge>}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>
      </div>

      {/* New Deployment Modal */}
      <Modal
        open={showNewDeployment}
        onClose={handleCloseModal}
        title={
          deployStep === 1
            ? "What to deploy"
            : deployStep === 2
            ? "Where to deploy"
            : deployStep === 3
            ? "Rollout settings"
            : "Review and deploy"
        }
        step={{ current: deployStep, total: 4 }}
      >
        <ModalStepper steps={4} current={deployStep} />

        {/* Step 1: What */}
        {deployStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose a config to deploy. Only gate-passed configs from recent sweeps are shown.
            </p>

            <div className="space-y-3">
              <p className="text-label-mono text-muted">FROM SWEEPS</p>
              {passedConfigs.map((config) => (
                <button
                  key={config.config}
                  onClick={() => setSelectedConfig(config.config)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedConfig === config.config
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{config.config}</p>
                      <p className="text-body-small text-muted">
                        ${config.cost.toFixed(2)} per 1M · p95 {config.p95}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={config.status.tone}>{config.status.label}</Badge>
                      {selectedConfig === config.config && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {recipes.length > 0 && (
                <>
                  <p className="text-label-mono text-muted pt-2">FROM RECIPES</p>
                  {recipes.slice(0, 2).map((recipe) => (
                    <button
                      key={recipe.id}
                      onClick={() => setSelectedConfig(recipe.name)}
                      className={`w-full p-4 rounded-sm border text-left transition-all ${
                        selectedConfig === recipe.name
                          ? "border-ember bg-ember-tint"
                          : "border-line bg-card hover:bg-panel"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-body-strong text-ink">{recipe.name}</p>
                          <p className="text-body-small text-muted">{recipe.evidence}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone="promoted">{recipe.version}</Badge>
                          {selectedConfig === recipe.name && (
                            <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                              <Check size={12} className="text-white" />
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Where */}
        {deployStep === 2 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose where to deploy. Only targets with the required GPU type are available.
            </p>
            <div className="space-y-2">
              {targets.map((target) => {
                const isDisabled = target.status.tone !== "healthy";
                return (
                  <button
                    key={target.title}
                    onClick={() => !isDisabled && setSelectedTarget(target.title)}
                    disabled={isDisabled}
                    className={`w-full p-4 rounded-sm border text-left transition-all ${
                      isDisabled
                        ? "border-line bg-panel opacity-50 cursor-not-allowed"
                        : selectedTarget === target.title
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-card hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-body-strong text-ink">{target.title}</p>
                        <p className="text-body-small text-muted">{target.meta}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={target.status.tone}>{target.status.label}</Badge>
                        {selectedTarget === target.title && !isDisabled && (
                          <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Rollout */}
        {deployStep === 3 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Configure how traffic shifts to the new deployment. Each step compares metrics with the previous version.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-2">Rollout steps</label>
              <div className="flex gap-2">
                {["10%", "50%", "100%"].map((step) => (
                  <button
                    key={step}
                    onClick={() => {
                      if (step === "100%") return; // Always keep 100%
                      setRolloutSteps(
                        rolloutSteps.includes(step)
                          ? rolloutSteps.filter((s) => s !== step)
                          : [...rolloutSteps, step].sort((a, b) => parseInt(a) - parseInt(b))
                      );
                    }}
                    className={`px-4 py-2 rounded-sm text-body-small font-medium transition-colors ${
                      rolloutSteps.includes(step)
                        ? "bg-healthy text-white"
                        : "bg-card border border-line text-ink hover:bg-panel"
                    } ${step === "100%" ? "cursor-default" : ""}`}
                  >
                    {step}
                  </button>
                ))}
              </div>
              <p className="text-body-small text-muted mt-2">
                Traffic will shift: {rolloutSteps.join(" → ")}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between py-3 border-b border-line">
                <div>
                  <p className="text-body-strong text-ink">Auto-rollback</p>
                  <p className="text-body-small text-muted">Revert if quality drops below the gate for 10 min</p>
                </div>
                <Toggle checked={autoRollback} onChange={(val) => setAutoRollback(val)} />
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-body-strong text-ink">Pause before 100%</p>
                  <p className="text-body-small text-muted">Require manual approval for the final step</p>
                </div>
                <Toggle checked={pauseBefore100} onChange={(val) => setPauseBefore100(val)} />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {deployStep === 4 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Review your deployment settings before starting the rollout.
            </p>

            <Card className="bg-panel">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Config</span>
                  <span className="text-body-strong text-ink">{selectedConfig}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Target</span>
                  <span className="text-body-strong text-ink">{selectedTarget}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Rollout</span>
                  <span className="text-body text-ink">{rolloutSteps.join(" → ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Auto-rollback</span>
                  <Badge tone={autoRollback ? "healthy" : "neutral"}>
                    {autoRollback ? "On" : "Off"}
                  </Badge>
                </div>
                {pauseBefore100 && (
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Approval required</span>
                    <Badge tone="promoted">Before 100%</Badge>
                  </div>
                )}
              </div>
            </Card>

            <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
              <p className="text-body text-healthy">
                The rollout will start at {rolloutSteps[0]} traffic. Each step runs for at least 5 minutes before proceeding.
              </p>
            </div>
          </div>
        )}

        <ModalFooter onCancel={handleCloseModal}>
          {deployStep > 1 && (
            <Button variant="secondary" onClick={handlePrevStep}>
              Back
            </Button>
          )}
          {deployStep < 4 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              disabled={
                (deployStep === 1 && !selectedConfig) ||
                (deployStep === 2 && !selectedTarget)
              }
            >
              Continue
            </Button>
          ) : (
            <Button variant="ember" onClick={handleStartRollout}>
              Start rollout
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Promote to 100% Modal */}
      <Modal
        open={showPromote100}
        onClose={() => setShowPromote100(false)}
        title="Promote to 100%"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            This will route all traffic to the new deployment. The previous version will be kept as a rollback target.
          </p>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Endpoint</span>
                <span className="text-body-strong text-ink">{activeRollout.endpoint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Change</span>
                <span className="text-body text-ink">{activeRollout.change}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Current traffic</span>
                <span className="text-body text-ink">50%</span>
              </div>
            </div>
          </Card>

          <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
            <p className="text-body text-healthy">
              Canary metrics look healthy. Quality is within gate threshold.
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowPromote100(false)}>
          <Button
            variant="ember"
            icon={ArrowRight}
            onClick={handleConfirmPromote100}
            disabled={isPromoting}
          >
            {isPromoting ? "Promoting..." : "Promote to 100%"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Roll back Modal */}
      <Modal
        open={showRollback}
        onClose={() => setShowRollback(false)}
        title="Roll back deployment"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            This will immediately route all traffic back to the previous version.
          </p>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Endpoint</span>
                <span className="text-body-strong text-ink">{activeRollout.endpoint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Rolling back</span>
                <span className="text-body text-ink">{activeRollout.change}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Reverting to</span>
                <span className="text-body text-ink">Previous config</span>
              </div>
            </div>
          </Card>

          <div className="p-3 bg-ember-tint border border-ember/20 rounded-sm">
            <p className="text-body text-ember-text">
              Traffic will immediately shift to the previous version. This cannot be undone.
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowRollback(false)}>
          <Button
            variant="ember"
            icon={Undo2}
            onClick={handleConfirmRollback}
            disabled={isRollingBack}
          >
            {isRollingBack ? "Rolling back..." : "Roll back now"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Audit Log Drawer */}
      <Drawer
        open={showAuditLog}
        onClose={() => setShowAuditLog(false)}
        title="Audit log"
      >
        <div className="space-y-1">
          {auditLogEntries.map((entry) => (
            <div key={entry.id} className="p-3 border-b border-line last:border-b-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-body-strong text-ink">{entry.action}</p>
                  <p className="text-body-small text-muted">{entry.endpoint}</p>
                </div>
                <Badge tone="neutral">{entry.time}</Badge>
              </div>
              <p className="text-body-small text-muted mt-1">{entry.user}</p>
            </div>
          ))}
        </div>
      </Drawer>
    </AppShell>
  );
}
