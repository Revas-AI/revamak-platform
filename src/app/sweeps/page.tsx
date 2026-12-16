"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Plus,
  ArrowRight,
  SlidersHorizontal,
  Copy,
  Check,
  Loader2,
  Pause,
  Square,
  Play,
  Zap,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card,
  SectionHeader,
  Badge,
  Button,
  ListRow,
  ListRowGroup,
  DataTable,
  EmptyState,
  Modal,
  ModalFooter,
  ModalStepper,
  Toggle,
} from "@/components/ui";
import { ConfigBarChart } from "@/components/charts";
import { useShowEmpty } from "@/components/dev";
import {
  sweep,
  sweepResults,
  pipelines,
  activeSweepRun,
  earlyStoppingDefaults,
  type SweepRun,
  type ConfigProgress,
  type EarlyStoppingStatus,
} from "@/lib/mock";

// Sweep options
const quantOptions = ["fp16", "fp8", "awq", "int4"];
const batchOptions = ["32", "64", "128"];
const specDecodeOptions = ["off", "on"];
const gpuOptions = ["L40S", "A100", "H100", "Jetson Orin"];

// Status badge colors
const statusColors: Record<EarlyStoppingStatus, "healthy" | "alert" | "neutral" | "promoted"> = {
  monitoring: "neutral",
  at_risk: "promoted",
  stopped: "alert",
  completed: "healthy",
  predicted_winner: "healthy",
};

const statusLabels: Record<EarlyStoppingStatus, string> = {
  monitoring: "Monitoring",
  at_risk: "At Risk",
  stopped: "Stopped",
  completed: "Completed",
  predicted_winner: "Leading",
};

// Active Sweep Banner Component
function ActiveSweepBanner({
  run,
  onPause,
  onStopAll,
  onResume,
}: {
  run: SweepRun;
  onPause: () => void;
  onStopAll: () => void;
  onResume: () => void;
}) {
  const totalProgress =
    run.configProgress.reduce((sum, c) => sum + c.progress, 0) / run.totalConfigs;
  const runningConfigs = run.configProgress.filter(
    (c) => c.earlyStoppingStatus !== "stopped" && c.earlyStoppingStatus !== "completed"
  ).length;

  return (
    <Card className="border-2 border-ember bg-ember-tint/30">
      <div className="p-4">
        {/* Header: Running indicator + controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            {run.status === "running" ? (
              <Loader2 size={24} className="animate-spin text-ember" />
            ) : (
              <Pause size={24} className="text-muted" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-body-strong text-ink">
                  Sweep {run.status === "running" ? "running" : "paused"}: {run.model}
                </h3>
                {run.earlyStoppingEnabled && (
                  <Badge tone="promoted">Smart stopping</Badge>
                )}
              </div>
              <p className="text-body-small text-muted">
                {run.completedConfigs} completed · {run.stoppedConfigs} stopped early ·{" "}
                {runningConfigs} running · Est. {run.estimatedTimeRemaining} remaining
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {run.status === "running" ? (
              <>
                <Button variant="secondary" icon={Pause} onClick={onPause}>
                  Pause
                </Button>
                <Button variant="ember" icon={Square} onClick={onStopAll}>
                  Stop all
                </Button>
              </>
            ) : (
              <Button variant="primary" icon={Play} onClick={onResume}>
                Resume
              </Button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-3 bg-panel rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-ember rounded-full transition-all duration-500"
            style={{ width: `${totalProgress}%` }}
          />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-label-mono text-muted">CURRENT BEST</p>
            <p className="text-body-strong text-ink">{run.currentBest.config}</p>
          </div>
          <div>
            <p className="text-label-mono text-muted">COST</p>
            <p className="text-number-medium text-healthy">${run.currentBest.cost.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-label-mono text-muted">QUALITY</p>
            <p className="text-number-medium text-ink">{run.currentBest.quality.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-label-mono text-muted">COMPUTE SAVED</p>
            <p className="text-number-medium text-healthy flex items-center gap-1">
              <Zap size={16} />$
              {run.computeSavedTotal.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Config Progress Card Component
function ConfigProgressCard({
  config,
  onStop,
}: {
  config: ConfigProgress;
  onStop: () => void;
}) {
  const isStopped = config.earlyStoppingStatus === "stopped";
  const isCompleted = config.earlyStoppingStatus === "completed";

  return (
    <Card className={isStopped ? "opacity-60" : ""}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-body-strong text-ink">{config.configName}</span>
          <Badge tone={statusColors[config.earlyStoppingStatus]}>
            {statusLabels[config.earlyStoppingStatus]}
          </Badge>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-panel rounded-full overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isStopped ? "bg-ember" : config.earlyStoppingStatus === "predicted_winner" ? "bg-healthy" : "bg-ink"
            }`}
            style={{ width: `${config.progress}%` }}
          />
        </div>

        {/* Progress percentage */}
        <p className="text-body-small text-muted mb-3">{config.progress}% complete</p>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 gap-2 text-body-small mb-3">
          <div>
            <span className="text-muted">Current cost: </span>
            <span className="text-ink font-medium">${config.currentCost.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted">Predicted: </span>
            <span className="text-healthy font-medium">${config.predictedFinalCost.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted">Quality: </span>
            <span className="text-ink font-medium">{config.currentQuality.toFixed(1)}%</span>
          </div>
          <div>
            <span className="text-muted">Confidence: </span>
            <span className={`font-medium ${config.confidenceLevel >= 80 ? "text-healthy" : config.confidenceLevel >= 50 ? "text-ink" : "text-muted"}`}>
              {config.confidenceLevel}%
            </span>
          </div>
        </div>

        {/* Latency */}
        <p className="text-body-small text-muted mb-3">
          Latency: {config.currentLatency}ms
        </p>

        {/* Stop reason or action */}
        {config.stoppedReason ? (
          <div className="flex items-start gap-2 p-2 bg-ember-tint rounded-sm">
            <AlertTriangle size={14} className="text-ember mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-body-small text-ember-text">{config.stoppedReason}</p>
              {config.computeSaved && (
                <p className="text-body-small text-muted mt-1">
                  Saved ${config.computeSaved.toFixed(2)} compute
                </p>
              )}
            </div>
          </div>
        ) : !isCompleted && !isStopped ? (
          <Button variant="secondary" size="small" icon={Square} onClick={onStop}>
            Stop config
          </Button>
        ) : isCompleted ? (
          <div className="flex items-center gap-2 text-body-small text-healthy">
            <Check size={14} />
            Evaluation complete
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export default function SweepsPage() {
  return (
    <Suspense fallback={<SweepsPageLoading />}>
      <SweepsPageContent />
    </Suspense>
  );
}

function SweepsPageLoading() {
  return (
    <AppShell section="OPTIMIZE" title="Sweeps">
      <div className="animate-pulse space-y-6">
        <div className="h-24 bg-panel rounded-sm" />
        <div className="h-64 bg-panel rounded-sm" />
      </div>
    </AppShell>
  );
}

function SweepsPageContent() {
  const isEmpty = useShowEmpty();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Active sweep state (toggle to show running sweep UI)
  const [showActiveSweep, setShowActiveSweep] = useState(true);
  const [currentSweepRun, setCurrentSweepRun] = useState<SweepRun>(activeSweepRun);

  // New Sweep modal state
  const [showNewSweep, setShowNewSweep] = useState(false);

  // Auto-open modal if ?new=true
  useEffect(() => {
    if (searchParams.get("new") === "true") {
      setShowNewSweep(true);
      // Clear the query param
      router.replace("/sweeps", { scroll: false });
    }
  }, [searchParams, router]);

  const [sweepStep, setSweepStep] = useState(1);
  const [selectedPipeline, setSelectedPipeline] = useState<string | null>(null);
  const [selectedQuant, setSelectedQuant] = useState<string[]>(["fp16", "fp8"]);
  const [selectedBatch, setSelectedBatch] = useState<string[]>(["32", "64"]);
  const [selectedSpecDecode, setSelectedSpecDecode] = useState<string[]>(["off", "on"]);
  const [selectedGpu, setSelectedGpu] = useState<string[]>(["L40S"]);

  // Early stopping settings
  const [earlyStoppingEnabled, setEarlyStoppingEnabled] = useState(earlyStoppingDefaults.enabled);
  const [autoStopThreshold, setAutoStopThreshold] = useState(earlyStoppingDefaults.autoStopThreshold);
  const [minProgress, setMinProgress] = useState(earlyStoppingDefaults.minProgressBeforeStop);

  const toggleOption = (option: string, selected: string[], setSelected: (val: string[]) => void) => {
    if (selected.includes(option)) {
      if (selected.length > 1) {
        setSelected(selected.filter((o) => o !== option));
      }
    } else {
      setSelected([...selected, option]);
    }
  };

  const configCount =
    selectedQuant.length * selectedBatch.length * selectedSpecDecode.length * selectedGpu.length;
  const estimatedCost = configCount * 3; // $3 per config estimate
  const estimatedTime = Math.ceil(configCount * 2.5); // 2.5 min per config
  const estimatedSavings = earlyStoppingEnabled ? Math.round(estimatedCost * 0.3) : 0; // ~30% savings estimate

  const handleNewSweep = () => {
    setShowNewSweep(true);
    setSweepStep(1);
    setSelectedPipeline(null);
    setEarlyStoppingEnabled(earlyStoppingDefaults.enabled);
    setAutoStopThreshold(earlyStoppingDefaults.autoStopThreshold);
    setMinProgress(earlyStoppingDefaults.minProgressBeforeStop);
  };

  const handleCloseModal = () => {
    setShowNewSweep(false);
  };

  const handleNextStep = () => {
    if (sweepStep < 3) {
      setSweepStep(sweepStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (sweepStep > 1) {
      setSweepStep(sweepStep - 1);
    }
  };

  const handleStartSweep = () => {
    console.log("Starting sweep:", {
      pipeline: selectedPipeline,
      quant: selectedQuant,
      batch: selectedBatch,
      specDecode: selectedSpecDecode,
      gpu: selectedGpu,
      earlyStopping: {
        enabled: earlyStoppingEnabled,
        autoStopThreshold,
        minProgress,
      },
    });
    setShowNewSweep(false);
    setShowActiveSweep(true);
  };

  const handlePauseSweep = () => {
    setCurrentSweepRun({ ...currentSweepRun, status: "paused" });
  };

  const handleResumeSweep = () => {
    setCurrentSweepRun({ ...currentSweepRun, status: "running" });
  };

  const handleStopAllConfigs = () => {
    setCurrentSweepRun({ ...currentSweepRun, status: "stopped" });
    setShowActiveSweep(false);
  };

  const handleStopConfig = (configId: string) => {
    const updatedProgress = currentSweepRun.configProgress.map((c) =>
      c.configId === configId
        ? {
            ...c,
            earlyStoppingStatus: "stopped" as EarlyStoppingStatus,
            stoppedReason: "Manually stopped by user",
            computeSaved: (100 - c.progress) / 100 * 3, // Estimate saved compute
          }
        : c
    );
    const newStoppedCount = updatedProgress.filter((c) => c.earlyStoppingStatus === "stopped").length;
    const newSaved = updatedProgress.reduce((sum, c) => sum + (c.computeSaved || 0), 0);
    setCurrentSweepRun({
      ...currentSweepRun,
      configProgress: updatedProgress,
      stoppedConfigs: newStoppedCount,
      computeSavedTotal: newSaved,
    });
  };

  // Promote winner modal state
  const [showPromote, setShowPromote] = useState(false);
  const [promoteTarget, setPromoteTarget] = useState("production");
  const [isPromoting, setIsPromoting] = useState(false);

  // Edit spec modal state
  const [showEditSpec, setShowEditSpec] = useState(false);
  const [editModel, setEditModel] = useState(sweep.model);
  const [editBase, setEditBase] = useState(sweep.base);
  const [editEvalSet, setEditEvalSet] = useState(sweep.evalSet);

  const handlePromoteWinner = () => {
    setShowPromote(true);
    setPromoteTarget("production");
  };

  const handleConfirmPromote = async () => {
    setIsPromoting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Promoted winner to:", promoteTarget);
    setIsPromoting(false);
    setShowPromote(false);
  };

  const handleEditSpec = () => {
    setEditModel(sweep.model);
    setEditBase(sweep.base);
    setEditEvalSet(sweep.evalSet);
    setShowEditSpec(true);
  };

  const handleSaveSpec = () => {
    console.log("Saving spec:", { model: editModel, base: editBase, evalSet: editEvalSet });
    setShowEditSpec(false);
  };

  const handleExportResults = () => {
    // Create CSV content
    const headers = ["Config", "Cost per 1M", "p95 TTFT", "Status"];
    const rows = sweepResults.map((r) => [r.config, `$${r.cost.toFixed(2)}`, r.p95, r.status.label]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    // Download as CSV
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sweep-results-${sweep.model}-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Sweeps"
        action={{ label: "New sweep", icon: Plus, onClick: handleNewSweep }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={SlidersHorizontal}
            title="No sweeps yet"
            description="A sweep tests multiple model configurations against your quality gate and finds the cheapest one that passes. Configure your first sweep to start optimizing costs."
            action={{
              label: "Create your first sweep",
              icon: Plus,
            }}
            secondaryAction={{
              label: "Import from YAML",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  const barData = sweepResults.map((r) => ({
    label: r.config,
    shortLabel: r.short,
    value: r.cost * 100,
    winner: r.winner,
    failed: r.failed,
  }));

  return (
    <AppShell
      section="OPTIMIZE"
      title="Sweeps"
      action={{ label: "New sweep", icon: Plus, onClick: handleNewSweep }}
    >
      <div className="space-y-6">
        {/* Active Sweep Banner - show when sweep is running */}
        {showActiveSweep && currentSweepRun && (
          <>
            <ActiveSweepBanner
              run={currentSweepRun}
              onPause={handlePauseSweep}
              onStopAll={handleStopAllConfigs}
              onResume={handleResumeSweep}
            />

            {/* Config Progress Grid */}
            <Card>
              <SectionHeader
                title="Config progress"
                subtitle="Real-time status of each configuration"
                trailing={
                  <div className="flex items-center gap-2">
                    <Badge tone="healthy">{currentSweepRun.completedConfigs} completed</Badge>
                    <Badge tone="alert">{currentSweepRun.stoppedConfigs} stopped</Badge>
                  </div>
                }
              />
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {currentSweepRun.configProgress.map((config) => (
                  <ConfigProgressCard
                    key={config.configId}
                    config={config}
                    onStop={() => handleStopConfig(config.configId)}
                  />
                ))}
              </div>
            </Card>

            {/* Savings Summary */}
            {currentSweepRun.computeSavedTotal > 0 && (
              <Card className="bg-healthy/5 border-healthy/20">
                <div className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-healthy/10 flex items-center justify-center">
                    <TrendingDown size={24} className="text-healthy" />
                  </div>
                  <div>
                    <p className="text-body-strong text-healthy">
                      Smart early stopping saved ${currentSweepRun.computeSavedTotal.toFixed(2)} so far
                    </p>
                    <p className="text-body-small text-muted">
                      {currentSweepRun.stoppedConfigs} configs stopped early based on predicted quality
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}

        {/* Winner band - show when not actively running */}
        {!showActiveSweep && (
          <Card variant="night">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <span className="text-label-mono text-on-night-muted block mb-1">
                  WINNER · {sweep.model.toUpperCase()}
                </span>
                <h3 className="text-heading-section text-on-night mb-1">{sweep.winner.config}</h3>
                <p className="text-body-small text-on-night-muted">
                  {sweep.winner.costPer1M} per 1M tokens · p95 TTFT {sweep.winner.p95} · quality{" "}
                  {sweep.winner.quality}
                </p>
              </div>
              <Button
                variant="ember"
                icon={ArrowRight}
                fullWidth
                className="md:w-auto"
                onClick={handlePromoteWinner}
              >
                Promote winner
              </Button>
            </div>
          </Card>
        )}

        {/* Chart + Sweep config */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
          {/* Config bar chart */}
          <Card className="xl:col-span-2">
            <SectionHeader
              title="Cost per 1M tokens by config"
              subtitle="Dashed line is the gate threshold · grey bar failed quality"
              trailing={<Badge tone="neutral">{sweep.progress}</Badge>}
            />
            <ConfigBarChart data={barData} gateThreshold={sweep.gateCostPer1M * 100} />
          </Card>

          {/* Sweep config - hidden on phone */}
          <Card className="hidden md:flex">
            <SectionHeader
              title="Sweep config"
              subtitle={`${sweep.model} · ${sweep.base} · ${sweep.evalSet}`}
              trailing={
                <Button variant="secondary" icon={SlidersHorizontal} onClick={handleEditSpec}>
                  Edit spec
                </Button>
              }
            />
            <div className="flex flex-wrap gap-2">
              {sweep.axes.map((axis) => (
                <Badge key={axis} tone="neutral">
                  {axis}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Results */}
        <Card>
          <SectionHeader
            title="Results"
            trailing={
              <Button variant="secondary" icon={Copy} onClick={handleExportResults}>
                Export
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "config", header: "Config", className: "w-1/3" },
                { key: "cost", header: "$/1M", render: (item) => `$${item.cost.toFixed(2)}` },
                { key: "p95", header: "p95" },
                {
                  key: "status",
                  header: "Gate",
                  render: (item) => <Badge tone={item.status.tone}>{item.status.label}</Badge>,
                },
              ]}
              data={sweepResults}
              keyField="config"
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <SectionHeader title="Configs" subtitle={sweep.progress} />
            <ListRowGroup>
              {sweepResults.map((result) => (
                <ListRow
                  key={result.config}
                  title={result.config}
                  meta={`$${result.cost.toFixed(2)} · p95 ${result.p95}`}
                  trailing={<Badge tone={result.status.tone}>{result.status.label}</Badge>}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>
      </div>

      {/* New Sweep Modal */}
      <Modal
        open={showNewSweep}
        onClose={handleCloseModal}
        title={
          sweepStep === 1
            ? "Select a pipeline"
            : sweepStep === 2
            ? "Configure options"
            : "Review and run"
        }
        step={{ current: sweepStep, total: 3 }}
      >
        <ModalStepper steps={3} current={sweepStep} />

        {/* Step 1: Pipeline */}
        {sweepStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose the pipeline to sweep. The sweep will test all combinations of the options you
              configure.
            </p>
            <div className="space-y-2">
              {pipelines.map((pipeline) => (
                <button
                  key={pipeline.name}
                  onClick={() => setSelectedPipeline(pipeline.name)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedPipeline === pipeline.name
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{pipeline.name}</p>
                      <p className="text-body-small text-muted">
                        {pipeline.config} · Last sweep {pipeline.lastSweep}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={pipeline.status.tone}>{pipeline.status.label}</Badge>
                      {selectedPipeline === pipeline.name && (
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
        )}

        {/* Step 2: Options */}
        {sweepStep === 2 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Select options to sweep. Each combination becomes a config to benchmark.
            </p>

            {/* Quantization */}
            <div>
              <label className="text-label-mono text-muted block mb-2">QUANTIZATION</label>
              <div className="flex flex-wrap gap-2">
                {quantOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => toggleOption(opt, selectedQuant, setSelectedQuant)}
                    className={`px-3 py-1.5 rounded-sm text-body-small font-medium transition-colors ${
                      selectedQuant.includes(opt)
                        ? "bg-healthy text-white"
                        : "bg-card border border-line text-ink hover:bg-panel"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Batch size */}
            <div>
              <label className="text-label-mono text-muted block mb-2">BATCH SIZE</label>
              <div className="flex flex-wrap gap-2">
                {batchOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => toggleOption(opt, selectedBatch, setSelectedBatch)}
                    className={`px-3 py-1.5 rounded-sm text-body-small font-medium transition-colors ${
                      selectedBatch.includes(opt)
                        ? "bg-healthy text-white"
                        : "bg-card border border-line text-ink hover:bg-panel"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Speculative decoding */}
            <div>
              <label className="text-label-mono text-muted block mb-2">SPECULATIVE DECODING</label>
              <div className="flex flex-wrap gap-2">
                {specDecodeOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => toggleOption(opt, selectedSpecDecode, setSelectedSpecDecode)}
                    className={`px-3 py-1.5 rounded-sm text-body-small font-medium transition-colors ${
                      selectedSpecDecode.includes(opt)
                        ? "bg-healthy text-white"
                        : "bg-card border border-line text-ink hover:bg-panel"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* GPU */}
            <div>
              <label className="text-label-mono text-muted block mb-2">GPU TYPE</label>
              <div className="flex flex-wrap gap-2">
                {gpuOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => toggleOption(opt, selectedGpu, setSelectedGpu)}
                    className={`px-3 py-1.5 rounded-sm text-body-small font-medium transition-colors ${
                      selectedGpu.includes(opt)
                        ? "bg-healthy text-white"
                        : "bg-card border border-line text-ink hover:bg-panel"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Early Stopping Settings */}
            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-body-strong text-ink flex items-center gap-2">
                    <Zap size={16} className="text-ember" />
                    Smart early stopping
                  </p>
                  <p className="text-body-small text-muted">
                    Stop configs predicted to fail quality gate
                  </p>
                </div>
                <Toggle checked={earlyStoppingEnabled} onChange={setEarlyStoppingEnabled} />
              </div>

              {earlyStoppingEnabled && (
                <div className="space-y-4 pl-4 border-l-2 border-ember">
                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-body-small text-muted">Auto-stop confidence</label>
                      <span className="text-body-small text-ink font-medium">{autoStopThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={95}
                      value={autoStopThreshold}
                      onChange={(e) => setAutoStopThreshold(Number(e.target.value))}
                      className="w-full h-2 bg-panel rounded-full appearance-none cursor-pointer accent-ember"
                    />
                    <p className="text-body-small text-muted mt-1">
                      Stop when {autoStopThreshold}% confident config will fail gate
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-body-small text-muted">Minimum progress</label>
                      <span className="text-body-small text-ink font-medium">{minProgress}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={50}
                      value={minProgress}
                      onChange={(e) => setMinProgress(Number(e.target.value))}
                      className="w-full h-2 bg-panel rounded-full appearance-none cursor-pointer accent-ember"
                    />
                    <p className="text-body-small text-muted mt-1">
                      Wait until {minProgress}% complete before stopping
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Estimate */}
            <Card className="bg-night">
              <div className="text-center">
                <p className="text-number-large text-on-night">{configCount} configs</p>
                <p className="text-body text-on-night-muted">
                  about ${estimatedCost} · {estimatedTime} min
                </p>
                {earlyStoppingEnabled && estimatedSavings > 0 && (
                  <p className="text-body-small text-healthy mt-1">
                    Est. ${estimatedSavings} savings with smart stopping
                  </p>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Step 3: Review */}
        {sweepStep === 3 && (
          <div className="space-y-4">
            <p className="text-body text-muted">Review your sweep configuration before starting.</p>

            <Card className="bg-panel">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pipeline</span>
                  <span className="text-body-strong text-ink">{selectedPipeline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Quantization</span>
                  <span className="text-body text-ink">{selectedQuant.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Batch sizes</span>
                  <span className="text-body text-ink">{selectedBatch.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Spec decode</span>
                  <span className="text-body text-ink">{selectedSpecDecode.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">GPU types</span>
                  <span className="text-body text-ink">{selectedGpu.join(", ")}</span>
                </div>
                {earlyStoppingEnabled && (
                  <>
                    <div className="border-t border-line pt-3 mt-3">
                      <div className="flex justify-between">
                        <span className="text-body-small text-muted">Smart early stopping</span>
                        <Badge tone="promoted">Enabled</Badge>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Auto-stop threshold</span>
                      <span className="text-body text-ink">{autoStopThreshold}% confidence</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Min progress</span>
                      <span className="text-body text-ink">{minProgress}%</span>
                    </div>
                  </>
                )}
              </div>
            </Card>

            <Card className="bg-night">
              <div className="text-center">
                <p className="text-number-large text-on-night">{configCount} configs</p>
                <p className="text-body text-on-night-muted">
                  about ${estimatedCost} · {estimatedTime} min
                </p>
                {earlyStoppingEnabled && estimatedSavings > 0 && (
                  <p className="text-body-small text-healthy mt-1">
                    Est. ${estimatedSavings} savings with smart stopping
                  </p>
                )}
              </div>
            </Card>

            <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
              <p className="text-body text-healthy">
                The sweep will benchmark all {configCount} configurations against your quality gate
                and find the cheapest one that passes.
                {earlyStoppingEnabled &&
                  " Configs predicted to fail will be stopped early to save compute."}
              </p>
            </div>
          </div>
        )}

        <ModalFooter onCancel={handleCloseModal}>
          {sweepStep > 1 && (
            <Button variant="secondary" onClick={handlePrevStep}>
              Back
            </Button>
          )}
          {sweepStep < 3 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              disabled={sweepStep === 1 && !selectedPipeline}
            >
              Continue
            </Button>
          ) : (
            <Button variant="ember" onClick={handleStartSweep}>
              Start sweep
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Promote Winner Modal */}
      <Modal open={showPromote} onClose={() => setShowPromote(false)} title="Promote winner">
        <div className="space-y-6">
          <p className="text-body text-muted">
            Deploy the winning configuration to production. This will start a gradual rollout.
          </p>

          {/* Winner summary */}
          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Config</span>
                <span className="text-body-strong text-ink">{sweep.winner.config}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Cost per 1M</span>
                <span className="text-body text-ink">{sweep.winner.costPer1M}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">p95 TTFT</span>
                <span className="text-body text-ink">{sweep.winner.p95}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Quality</span>
                <span className="text-body text-ink">{sweep.winner.quality}</span>
              </div>
            </div>
          </Card>

          {/* Target selection */}
          <div>
            <label className="text-label-mono text-muted block mb-2">DEPLOY TO</label>
            <div className="space-y-2">
              {["production", "staging", "canary"].map((target) => (
                <button
                  key={target}
                  onClick={() => setPromoteTarget(target)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    promoteTarget === target
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-body text-ink capitalize">{target}</span>
                    {promoteTarget === target && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
            <p className="text-body text-healthy">
              The rollout will start at 10% traffic and gradually increase to 100% over the next
              hour.
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowPromote(false)}>
          <Button
            variant="ember"
            icon={ArrowRight}
            onClick={handleConfirmPromote}
            disabled={isPromoting}
          >
            {isPromoting ? "Promoting..." : `Promote to ${promoteTarget}`}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Edit Spec Modal */}
      <Modal open={showEditSpec} onClose={() => setShowEditSpec(false)} title="Edit sweep spec">
        <div className="space-y-6">
          <p className="text-body text-muted">
            Update the sweep specification. Changes will apply to future runs.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">Model name</label>
            <input
              type="text"
              value={editModel}
              onChange={(e) => setEditModel(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Base model</label>
            <input
              type="text"
              value={editBase}
              onChange={(e) => setEditBase(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Eval set</label>
            <input
              type="text"
              value={editEvalSet}
              onChange={(e) => setEditEvalSet(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Gate threshold</span>
                <span className="text-body text-ink">${sweep.gateCostPer1M} per 1M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Quality minimum</span>
                <span className="text-body text-ink">99% of baseline</span>
              </div>
            </div>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowEditSpec(false)}>
          <Button variant="primary" onClick={handleSaveSpec}>
            Save changes
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
