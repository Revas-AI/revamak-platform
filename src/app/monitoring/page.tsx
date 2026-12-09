"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert, Undo2, Play, Activity, Check, Loader2 } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, EmptyState, Modal, ModalFooter, ModalStepper, Toggle } from "@/components/ui";
import { QualityLineChart } from "@/components/charts";
import { useShowEmpty } from "@/components/dev";
import { driftAlert, qualitySeries, qualityGate, capacityPlan, endpoints } from "@/lib/mock";

const alertTypes = [
  { id: "quality", title: "Quality drift", description: "Alert when eval score drops below the gate threshold" },
  { id: "latency", title: "Latency SLO breach", description: "Alert when p95 TTFT exceeds the target" },
  { id: "cost", title: "Cost spike", description: "Alert when cost per 1M tokens increases unexpectedly" },
  { id: "error", title: "Error rate", description: "Alert when error rate exceeds a threshold" },
];

const notifyChannels = [
  { id: "email", label: "Email", connected: true },
  { id: "slack", label: "Slack (#ml-alerts)", connected: true },
  { id: "pagerduty", label: "PagerDuty", connected: false },
];

export default function MonitoringPage() {
  const isEmpty = useShowEmpty();
  const router = useRouter();

  // Add Alert modal state
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [alertStep, setAlertStep] = useState(1);
  const [selectedAlertType, setSelectedAlertType] = useState<string | null>(null);
  const [threshold, setThreshold] = useState("1");
  const [duration, setDuration] = useState("10");
  const [selectedChannels, setSelectedChannels] = useState<string[]>(["email", "slack"]);
  const [autoRollback, setAutoRollback] = useState(true);

  const toggleChannel = (channelId: string) => {
    if (selectedChannels.includes(channelId)) {
      setSelectedChannels(selectedChannels.filter((c) => c !== channelId));
    } else {
      setSelectedChannels([...selectedChannels, channelId]);
    }
  };

  const handleAddAlert = () => {
    setShowAddAlert(true);
    setAlertStep(1);
    setSelectedAlertType(null);
  };

  const handleCloseModal = () => {
    setShowAddAlert(false);
  };

  const handleNextStep = () => {
    if (alertStep < 3) {
      setAlertStep(alertStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (alertStep > 1) {
      setAlertStep(alertStep - 1);
    }
  };

  const handleCreateAlert = () => {
    console.log("Creating alert:", {
      type: selectedAlertType,
      threshold,
      duration,
      channels: selectedChannels,
      autoRollback,
    });
    setShowAddAlert(false);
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
    console.log("Rolled back:", driftAlert.endpoint);
    setIsRollingBack(false);
    setShowRollback(false);
  };

  // Run forecast modal state
  const [showForecast, setShowForecast] = useState(false);
  const [isForecasting, setIsForecasting] = useState(false);
  const [forecastComplete, setForecastComplete] = useState(false);

  const handleRunForecast = () => {
    setShowForecast(true);
    setIsForecasting(false);
    setForecastComplete(false);
  };

  const handleConfirmForecast = async () => {
    setIsForecasting(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsForecasting(false);
    setForecastComplete(true);
  };

  if (isEmpty) {
    return (
      <AppShell
        section="OPERATE"
        title="Monitoring"
        action={{ label: "Add alert", icon: TriangleAlert, onClick: handleAddAlert }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Activity}
            title="No endpoints monitored"
            description="Monitor live models against their benchmarks. Get alerts when quality drifts or capacity runs low. Deploy an endpoint to start monitoring."
            action={{
              label: "Go to Deployments",
              icon: Play,
            }}
            secondaryAction={{
              label: "Configure alerts",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPERATE"
      title="Monitoring"
      action={{ label: "Add alert", icon: TriangleAlert, onClick: handleAddAlert }}
    >
      <div className="space-y-6">
        {/* Drift alert */}
        <Card variant="alert">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" role="alert">
            <div>
              <h3 className="text-body-strong text-ember-text mb-1">{driftAlert.title}</h3>
              <p className="text-body text-ink">{driftAlert.body}</p>
            </div>
            <Button variant="ember" icon={Undo2} fullWidth className="md:w-auto" onClick={handleRollback}>
              Roll back
            </Button>
          </div>
        </Card>

        {/* Chart + Capacity planner */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 xl:gap-6">
          {/* Quality chart */}
          <Card>
            <SectionHeader
              title={`Quality vs gate · ${driftAlert.endpoint}`}
              subtitle="Eval score on sampled live traffic · dashed line is the gate"
              trailing={<Badge tone="alert">−0.9 pts below gate</Badge>}
            />
            <QualityLineChart data={qualitySeries} gateThreshold={qualityGate} />
          </Card>

          {/* Capacity planner */}
          <Card>
            <SectionHeader
              title="Capacity planner"
              subtitle="Forecast for the next 30 days at current growth"
              trailing={
                <Button variant="secondary" icon={Play} className="hidden md:flex" onClick={handleRunForecast}>
                  Run forecast
                </Button>
              }
            />
            <ListRowGroup>
              {capacityPlan.map((item) => (
                <ListRow
                  key={item.title}
                  title={item.title}
                  meta={item.meta}
                  trailing={
                    <span className={`text-number-medium ${item.hot ? "text-ember-text" : "text-ink"}`}>
                      {item.value}
                    </span>
                  }
                />
              ))}
            </ListRowGroup>
          </Card>
        </div>

        {/* Endpoints */}
        <Card>
          <SectionHeader
            title="Endpoints"
            subtitle="7 live · 1 drifting"
            trailing={
              <button
                onClick={() => router.push("/deployments")}
                className="text-body text-ember-text cursor-pointer hover:underline"
              >
                View all
              </button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "name", header: "Endpoint", className: "w-1/3" },
                { key: "p95", header: "p95" },
                { key: "quality", header: "Quality" },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  ),
                },
              ]}
              data={endpoints}
              keyField="name"
              onRowClick={(item) => window.location.href = `/endpoints/${item.name}`}
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {endpoints.map((ep) => (
                <ListRow
                  key={ep.name}
                  title={ep.name}
                  meta={`p95 ${ep.p95} · quality ${ep.quality}`}
                  trailing={<Badge tone={ep.status.tone}>{ep.status.label}</Badge>}
                  onClick={() => window.location.href = `/endpoints/${ep.name}`}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>
      </div>

      {/* Add Alert Modal */}
      <Modal
        open={showAddAlert}
        onClose={handleCloseModal}
        title={
          alertStep === 1
            ? "What to monitor"
            : alertStep === 2
            ? "When to alert"
            : "How to notify"
        }
        step={{ current: alertStep, total: 3 }}
      >
        <ModalStepper steps={3} current={alertStep} />

        {/* Step 1: What */}
        {alertStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose what signal to monitor. Each alert type compares live metrics against your benchmarks.
            </p>
            <div className="space-y-2">
              {alertTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedAlertType(type.id)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedAlertType === type.id
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{type.title}</p>
                      <p className="text-body-small text-muted">{type.description}</p>
                    </div>
                    {selectedAlertType === type.id && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: When */}
        {alertStep === 2 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Configure when the alert should fire. The backtest shows how often this would have fired in the past.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-2">
                {selectedAlertType === "quality" && "Quality drop threshold (%)"}
                {selectedAlertType === "latency" && "p95 TTFT threshold (ms)"}
                {selectedAlertType === "cost" && "Cost increase threshold (%)"}
                {selectedAlertType === "error" && "Error rate threshold (%)"}
              </label>
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                {selectedAlertType === "quality" && `Alert when quality drops more than ${threshold}% below the gate`}
                {selectedAlertType === "latency" && `Alert when p95 exceeds ${threshold}ms`}
                {selectedAlertType === "cost" && `Alert when cost increases by more than ${threshold}%`}
                {selectedAlertType === "error" && `Alert when error rate exceeds ${threshold}%`}
              </p>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">Duration before alerting (minutes)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                Only alert if the condition persists for {duration} minutes
              </p>
            </div>

            {/* Backtest result */}
            <Card className="bg-panel">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-healthy-tint flex items-center justify-center">
                  <Check size={20} className="text-healthy" />
                </div>
                <div>
                  <p className="text-body-strong text-ink">Would have fired 2 times</p>
                  <p className="text-body-small text-muted">in the last 30 days</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Step 3: Then */}
        {alertStep === 3 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Choose how to be notified when the alert fires.
            </p>

            <div>
              <label className="text-label-mono text-muted block mb-2">NOTIFY VIA</label>
              <div className="space-y-2">
                {notifyChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => channel.connected && toggleChannel(channel.id)}
                    disabled={!channel.connected}
                    className={`w-full p-3 rounded-sm border text-left transition-all ${
                      !channel.connected
                        ? "border-line bg-panel opacity-50 cursor-not-allowed"
                        : selectedChannels.includes(channel.id)
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-card hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-body text-ink">{channel.label}</span>
                      <div className="flex items-center gap-2">
                        {!channel.connected && (
                          <span className="text-body-small text-ember-text">Connect</span>
                        )}
                        {channel.connected && selectedChannels.includes(channel.id) && (
                          <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedAlertType === "quality" && (
              <div className="flex items-center justify-between py-3 border-t border-line">
                <div>
                  <p className="text-body-strong text-ink">Auto-rollback</p>
                  <p className="text-body-small text-muted">
                    Automatically revert to the previous deployment
                  </p>
                </div>
                <Toggle checked={autoRollback} onChange={(val) => setAutoRollback(val)} />
              </div>
            )}

            {/* Summary */}
            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Alert type</span>
                  <span className="text-body text-ink">
                    {alertTypes.find((t) => t.id === selectedAlertType)?.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Threshold</span>
                  <span className="text-body text-ink">
                    {threshold}{selectedAlertType === "latency" ? "ms" : "%"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Duration</span>
                  <span className="text-body text-ink">{duration} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Channels</span>
                  <span className="text-body text-ink">
                    {selectedChannels.length > 0
                      ? selectedChannels.map((c) => notifyChannels.find((n) => n.id === c)?.label).join(", ")
                      : "None"}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={handleCloseModal}>
          {alertStep > 1 && (
            <Button variant="secondary" onClick={handlePrevStep}>
              Back
            </Button>
          )}
          {alertStep < 3 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              disabled={alertStep === 1 && !selectedAlertType}
            >
              Continue
            </Button>
          ) : (
            <Button
              variant="ember"
              onClick={handleCreateAlert}
              disabled={selectedChannels.length === 0}
            >
              Create alert
            </Button>
          )}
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
            Quality has drifted below the gate threshold. Rolling back will restore the previous deployment.
          </p>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Endpoint</span>
                <span className="text-body-strong text-ink">{driftAlert.endpoint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Issue</span>
                <span className="text-body text-ember-text">{driftAlert.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Reverting to</span>
                <span className="text-body text-ink">Previous config</span>
              </div>
            </div>
          </Card>

          <div className="p-3 bg-ember-tint border border-ember/20 rounded-sm">
            <p className="text-body text-ember-text">
              Traffic will immediately shift to the previous version. This should restore quality to above the gate threshold.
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

      {/* Run Forecast Modal */}
      <Modal
        open={showForecast}
        onClose={() => setShowForecast(false)}
        title="Capacity forecast"
      >
        <div className="space-y-4">
          {!isForecasting && !forecastComplete && (
            <>
              <p className="text-body text-muted">
                Run a capacity forecast based on current growth trends for the next 30 days.
              </p>
              <Card className="bg-panel">
                <div className="space-y-2">
                  {capacityPlan.map((item) => (
                    <div key={item.title} className="flex justify-between">
                      <span className="text-body-small text-muted">{item.title}</span>
                      <span className={`text-body ${item.hot ? "text-ember-text" : "text-ink"}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {isForecasting && (
            <div className="py-8 text-center">
              <Loader2 size={32} className="mx-auto mb-4 text-ember animate-spin" />
              <p className="text-body-strong text-ink">Running forecast...</p>
              <p className="text-body-small text-muted mt-1">Analyzing traffic patterns</p>
            </div>
          )}

          {forecastComplete && (
            <>
              <div className="py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
                  <Check size={24} className="text-white" />
                </div>
                <p className="text-body-strong text-ink">Forecast complete</p>
              </div>
              <Card className="bg-panel">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Peak traffic (30d)</span>
                    <span className="text-body-strong text-ink">+42%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">GPU headroom</span>
                    <span className="text-body text-healthy">18% buffer</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Recommended action</span>
                    <span className="text-body text-ink">No scaling needed</span>
                  </div>
                </div>
              </Card>
              <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
                <p className="text-body text-healthy">
                  Current capacity is sufficient for projected growth.
                </p>
              </div>
            </>
          )}
        </div>

        <ModalFooter onCancel={() => setShowForecast(false)}>
          {!isForecasting && !forecastComplete && (
            <Button variant="primary" icon={Play} onClick={handleConfirmForecast}>
              Run forecast
            </Button>
          )}
          {forecastComplete && (
            <Button variant="primary" onClick={() => setShowForecast(false)}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
