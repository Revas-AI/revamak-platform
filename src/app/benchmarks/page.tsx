"use client";

import { useState } from "react";
import { Play, BarChart3, Check, Loader2 } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, StatGrid, Badge, Button, ListRow, ListRowGroup, DataTable, EmptyState, Modal, ModalFooter, ModalStepper } from "@/components/ui";
import { ParetoScatter } from "@/components/charts";
import { useShowEmpty } from "@/components/dev";
import { benchmarkStats, scatterPoints, sloMs, loadProfile, benchmarkRuns, pipelines } from "@/lib/mock";

export default function BenchmarksPage() {
  const isEmpty = useShowEmpty();

  // New Benchmark modal state
  const [showNewBenchmark, setShowNewBenchmark] = useState(false);
  const [benchmarkStep, setBenchmarkStep] = useState(1);
  const [selectedPipeline, setSelectedPipeline] = useState<string | null>(null);
  const [concurrentUsers, setConcurrentUsers] = useState("64");
  const [duration, setDuration] = useState("5");

  const handleNewBenchmark = () => {
    setShowNewBenchmark(true);
    setBenchmarkStep(1);
    setSelectedPipeline(null);
  };

  const handleCloseBenchmarkModal = () => {
    setShowNewBenchmark(false);
  };

  const handleNextBenchmarkStep = () => {
    if (benchmarkStep < 2) {
      setBenchmarkStep(benchmarkStep + 1);
    }
  };

  const handlePrevBenchmarkStep = () => {
    if (benchmarkStep > 1) {
      setBenchmarkStep(benchmarkStep - 1);
    }
  };

  const handleStartBenchmark = () => {
    console.log("Starting benchmark:", { pipeline: selectedPipeline, concurrentUsers, duration });
    setShowNewBenchmark(false);
  };

  // Run Benchmark modal state
  const [showRunBenchmark, setShowRunBenchmark] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runComplete, setRunComplete] = useState(false);

  const handleRunBenchmark = () => {
    setShowRunBenchmark(true);
    setIsRunning(false);
    setRunComplete(false);
  };

  const handleConfirmRunBenchmark = async () => {
    setIsRunning(true);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    setIsRunning(false);
    setRunComplete(true);
  };

  // Compare selected modal state
  const [showCompare, setShowCompare] = useState(false);

  const handleCompareSelected = () => {
    setShowCompare(true);
  };

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Benchmarks"
        action={{ label: "New benchmark", icon: Play, onClick: handleNewBenchmark }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={BarChart3}
            title="No benchmarks yet"
            description="Benchmarks measure latency and throughput under realistic load. Run your first benchmark to understand your model's performance characteristics."
            action={{
              label: "Run your first benchmark",
              icon: Play,
              onClick: handleNewBenchmark,
            }}
            secondaryAction={{
              label: "Configure load profile",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Benchmarks"
      action={{ label: "New benchmark", icon: Play, onClick: handleNewBenchmark }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={benchmarkStats} />

        {/* Scatter + Load profile */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 xl:gap-6">
          {/* Pareto scatter */}
          <Card>
            <SectionHeader
              title="Latency vs throughput"
              subtitle="support-classifier · each dot is a config at 64 concurrent users · ember line is the Pareto frontier"
              trailing={<Badge tone="neutral">12 configs</Badge>}
            />
            <ParetoScatter points={scatterPoints} sloMs={sloMs} />
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-body-strong text-ink">Up and to the right is better</span>
              <span className="text-body-small text-muted">Dashed line: 500 ms p95 SLO · grey: failed quality gate</span>
            </div>
          </Card>

          {/* Load profile */}
          <Card>
            <SectionHeader
              title="Load profile"
              subtitle="Next run · retail-support"
            />
            <ListRowGroup>
              {loadProfile.map((item) => (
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
            <Button variant="ember" icon={Play} fullWidth onClick={handleRunBenchmark}>
              Run benchmark
            </Button>
          </Card>
        </div>

        {/* Benchmark runs */}
        <Card>
          <SectionHeader
            title="Benchmark runs"
            subtitle="Every run is versioned with its spec, hardware and eval set"
            trailing={
              <Button variant="secondary" icon={BarChart3} onClick={handleCompareSelected}>
                Compare selected
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "model", header: "Model · config", className: "w-1/4" },
                { key: "hw", header: "Hardware" },
                { key: "users", header: "Users", className: "hidden lg:table-cell" },
                { key: "p95", header: "p95 TTFT" },
                { key: "tps", header: "Tokens/s" },
                { key: "cost", header: "$/1M" },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  ),
                },
              ]}
              data={benchmarkRuns}
              keyField="model"
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {benchmarkRuns.map((run) => (
                <ListRow
                  key={run.model}
                  title={run.model}
                  meta={`${run.hw} · ${run.p95} · ${run.cost}`}
                  trailing={<Badge tone={run.status.tone}>{run.status.label}</Badge>}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>
      </div>

      {/* New Benchmark Modal */}
      <Modal
        open={showNewBenchmark}
        onClose={handleCloseBenchmarkModal}
        title={benchmarkStep === 1 ? "Select pipeline" : "Configure load"}
        step={{ current: benchmarkStep, total: 2 }}
      >
        <ModalStepper steps={2} current={benchmarkStep} />

        {/* Step 1: Select pipeline */}
        {benchmarkStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose a pipeline to benchmark. All configs will be tested under load.
            </p>
            <div className="space-y-2">
              {pipelines.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setSelectedPipeline(p.name)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedPipeline === p.name
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{p.name}</p>
                      <p className="text-body-small text-muted">{p.config}</p>
                    </div>
                    {selectedPipeline === p.name && (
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

        {/* Step 2: Configure load */}
        {benchmarkStep === 2 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Configure the load profile for the benchmark run.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-1">Concurrent users</label>
              <input
                type="number"
                value={concurrentUsers}
                onChange={(e) => setConcurrentUsers(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                Number of simulated users sending requests
              </p>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Duration (minutes)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                How long to run the benchmark
              </p>
            </div>

            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pipeline</span>
                  <span className="text-body-strong text-ink">{selectedPipeline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Estimated cost</span>
                  <span className="text-body text-ink">~${Number(duration) * 2}</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={handleCloseBenchmarkModal}>
          {benchmarkStep > 1 && (
            <Button variant="secondary" onClick={handlePrevBenchmarkStep}>
              Back
            </Button>
          )}
          {benchmarkStep < 2 ? (
            <Button
              variant="primary"
              onClick={handleNextBenchmarkStep}
              disabled={!selectedPipeline}
            >
              Continue
            </Button>
          ) : (
            <Button variant="ember" icon={Play} onClick={handleStartBenchmark}>
              Start benchmark
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Run Benchmark Modal */}
      <Modal
        open={showRunBenchmark}
        onClose={() => setShowRunBenchmark(false)}
        title="Run benchmark"
      >
        <div className="space-y-4">
          {!isRunning && !runComplete && (
            <>
              <p className="text-body text-muted">
                Run benchmark with the current load profile settings.
              </p>
              <Card className="bg-panel">
                <div className="space-y-2">
                  {loadProfile.map((item) => (
                    <div key={item.title} className="flex justify-between">
                      <span className="text-body-small text-muted">{item.title}</span>
                      <span className="text-body text-ink">{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {isRunning && (
            <div className="py-8 text-center">
              <Loader2 size={32} className="mx-auto mb-4 text-ember animate-spin" />
              <p className="text-body-strong text-ink">Running benchmark...</p>
              <p className="text-body-small text-muted mt-1">This may take a few minutes</p>
            </div>
          )}

          {runComplete && (
            <>
              <div className="py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
                  <Check size={24} className="text-white" />
                </div>
                <p className="text-body-strong text-ink">Benchmark complete</p>
              </div>
              <Card className="bg-panel">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">p95 TTFT</span>
                    <span className="text-body-strong text-ink">342 ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Throughput</span>
                    <span className="text-body text-ink">1,240 tokens/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Cost</span>
                    <span className="text-body text-ink">$0.33/1M</span>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>

        <ModalFooter onCancel={() => setShowRunBenchmark(false)}>
          {!isRunning && !runComplete && (
            <Button variant="ember" icon={Play} onClick={handleConfirmRunBenchmark}>
              Run benchmark
            </Button>
          )}
          {runComplete && (
            <Button variant="primary" onClick={() => setShowRunBenchmark(false)}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Compare Selected Modal */}
      <Modal
        open={showCompare}
        onClose={() => setShowCompare(false)}
        title="Compare benchmarks"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Select benchmark runs to compare side by side.
          </p>

          <div className="space-y-2">
            {benchmarkRuns.slice(0, 4).map((run) => (
              <div
                key={run.model}
                className="p-3 border border-line rounded-sm flex items-center justify-between"
              >
                <div>
                  <p className="text-body-strong text-ink">{run.model}</p>
                  <p className="text-body-small text-muted">{run.hw} · {run.p95}</p>
                </div>
                <Badge tone={run.status.tone}>{run.status.label}</Badge>
              </div>
            ))}
          </div>

          <Card className="bg-panel">
            <p className="text-body-small text-muted text-center">
              Select 2-4 runs from the table to compare metrics
            </p>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowCompare(false)}>
          <Button variant="primary" onClick={() => setShowCompare(false)}>
            Compare
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
