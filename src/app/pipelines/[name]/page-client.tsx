"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Play, Plus, GitBranch, Check, Loader2, Circle } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, EmptyState, Modal, ModalFooter, Button, Badge, Toggle } from "@/components/ui";
import { PipelineCanvas, YamlEditor, PipelineToolbar } from "@/components/pipeline";
import { useShowEmpty } from "@/components/dev";
import { pipeline } from "@/lib/pipeline";
import { getRangeForNode, getNodeAtLine, parseYaml } from "@/lib/spec";

type ViewMode = "Canvas" | "Split" | "Code";

type RunStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "failed";
};

const initialRunSteps: RunStep[] = [
  { id: "commit", label: "Commit changes", status: "pending" },
  { id: "profile", label: "Profile model", status: "pending" },
  { id: "sweep", label: "Run sweep", status: "pending" },
  { id: "gate", label: "Check gate", status: "pending" },
  { id: "promote", label: "Promote winner", status: "pending" },
];

export function PipelinePageClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const showEmpty = useShowEmpty();

  const pipelineName = params.name as string || pipeline.name;
  const initialView = (searchParams.get("view") as ViewMode) || "Split";

  const [viewMode, setViewMode] = useState<ViewMode>(initialView);
  const [yamlContent, setYamlContent] = useState(pipeline.yaml);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [parseError, setParseError] = useState<{ message: string; line: number } | null>(null);

  // Run Pipeline modal state
  const [showRunPipeline, setShowRunPipeline] = useState(false);
  const [runStep, setRunStep] = useState(1);
  const [commitOption, setCommitOption] = useState<"commit-and-run" | "run-last-commit">("commit-and-run");
  const [stopAfterGate, setStopAfterGate] = useState(false);
  const [runSteps, setRunSteps] = useState<RunStep[]>(initialRunSteps);
  const [isRunning, setIsRunning] = useState(false);

  const hasUnsavedChanges = yamlContent !== pipeline.yaml;

  // Validate modal state
  const [showValidate, setShowValidate] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validateResult, setValidateResult] = useState<"success" | "error" | null>(null);

  const handleValidate = async () => {
    setShowValidate(true);
    setIsValidating(true);
    setValidateResult(null);
    // Simulate validation
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsValidating(false);
    setValidateResult(parseError ? "error" : "success");
  };

  // Open PR modal state
  const [showOpenPR, setShowOpenPR] = useState(false);
  const [prTitle, setPrTitle] = useState("");
  const [isCreatingPR, setIsCreatingPR] = useState(false);

  const handleOpenPR = () => {
    setPrTitle(`Update ${pipelineName} config`);
    setShowOpenPR(true);
  };

  const handleCreatePR = async () => {
    setIsCreatingPR(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Created PR:", prTitle);
    setIsCreatingPR(false);
    setShowOpenPR(false);
  };

  const handleRunPipeline = () => {
    setShowRunPipeline(true);
    setRunStep(1);
    setRunSteps(initialRunSteps);
    setIsRunning(false);
  };

  const handleCloseRunModal = () => {
    setShowRunPipeline(false);
  };

  const handleStartRun = () => {
    setRunStep(2);
    setIsRunning(true);

    // Simulate pipeline run progress
    let stepIndex = 0;
    const interval = setInterval(() => {
      setRunSteps((prev) => {
        const newSteps = [...prev];
        if (stepIndex > 0) {
          newSteps[stepIndex - 1].status = "done";
        }
        if (stepIndex < newSteps.length) {
          newSteps[stepIndex].status = "running";
          stepIndex++;
        } else {
          clearInterval(interval);
          setIsRunning(false);
        }
        return newSteps;
      });
    }, 2000);
  };

  // Parse YAML and check validity
  const parseResult = useMemo(() => {
    const result = parseYaml(yamlContent);
    if (!result.valid && result.error) {
      setParseError(result.error);
    } else {
      setParseError(null);
    }
    return result;
  }, [yamlContent]);

  // Get highlight lines for selected node
  const highlightLines = useMemo(() => {
    if (!selectedNode) return null;
    return getRangeForNode(yamlContent, selectedNode);
  }, [selectedNode, yamlContent]);

  // Handle YAML content change
  const handleYamlChange = useCallback((newContent: string) => {
    setYamlContent(newContent);
  }, []);

  // Handle node selection from canvas
  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNode(nodeId);
  }, []);

  // Handle cursor line change in editor
  const handleCursorLineChange = useCallback((line: number) => {
    const nodeId = getNodeAtLine(yamlContent, line);
    if (nodeId && nodeId !== selectedNode) {
      setSelectedNode(nodeId);
    }
  }, [yamlContent, selectedNode]);

  // Determine sync status
  const syncStatus = parseError ? "invalid" : yamlContent !== pipeline.yaml ? "unsaved" : "synced";

  // Caption text
  const caption = selectedNode
    ? `Selected: ${selectedNode.charAt(0).toUpperCase() + selectedNode.slice(1)} → lines ${highlightLines?.start}–${highlightLines?.end}`
    : "Click a node or place your cursor in the YAML to select";

  // Empty state
  if (showEmpty) {
    return (
      <AppShell
        section="OPTIMIZE · PIPELINES"
        title={pipelineName}
        action={{ label: "Run pipeline", icon: Play, onClick: handleRunPipeline }}
      >
        <div className="flex flex-col h-[calc(100vh-180px)]">
          {/* Toolbar */}
          <PipelineToolbar
            pipelineName={pipelineName}
            branch={pipeline.branch}
            base={pipeline.base}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            syncStatus="synced"
            onValidate={handleValidate}
            onOpenPR={handleOpenPR}
          />

          {/* Empty state */}
          <div className="flex-1 p-4">
            <Card className="h-full flex items-center justify-center">
              <EmptyState
                icon={GitBranch}
                title="No steps in this pipeline"
                description="Add your first step to define your model config. Steps can include models, sweeps, gates, deployments, and more."
                action={{
                  label: "Add first step",
                  icon: Plus,
                }}
                secondaryAction={{
                  label: "Import from YAML",
                }}
              />
            </Card>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE · PIPELINES"
      title={pipelineName}
      action={{ label: "Run pipeline", icon: Play, onClick: handleRunPipeline }}
    >
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* Toolbar */}
        <PipelineToolbar
          pipelineName={pipelineName}
          branch={pipeline.branch}
          base={pipeline.base}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          syncStatus={syncStatus}
          errorLine={parseError?.line}
          onValidate={handleValidate}
          onOpenPR={handleOpenPR}
        />

        {/* Main content */}
        <div className="flex-1 flex gap-4 p-4 overflow-hidden">
          {/* Canvas */}
          {(viewMode === "Canvas" || viewMode === "Split") && (
            <div className={`${viewMode === "Split" ? "flex-1" : "w-full"} h-full`}>
              <PipelineCanvas
                pipelineNodes={pipeline.nodes}
                pipelineEdges={pipeline.edges}
                layout={pipeline.layout}
                selectedNode={selectedNode}
                onNodeSelect={handleNodeSelect}
                dimmed={!!parseError}
              />
            </div>
          )}

          {/* Editor */}
          {(viewMode === "Code" || viewMode === "Split") && (
            <div className={`${viewMode === "Split" ? "w-[470px]" : "w-full"} h-full flex-shrink-0`}>
              <YamlEditor
                value={yamlContent}
                onChange={handleYamlChange}
                highlightLines={highlightLines}
                onCursorLineChange={handleCursorLineChange}
              />
            </div>
          )}
        </div>

        {/* Caption */}
        <div className="px-4 pb-4">
          <p className="text-body-small text-muted">{caption}</p>
        </div>

        {/* Error banner */}
        {parseError && (
          <div className="mx-4 mb-4 p-3 bg-ember-tint border border-ember rounded-sm flex items-center justify-between">
            <span className="text-body text-ember-text">
              Invalid YAML at line {parseError.line}: {parseError.message}
            </span>
            <button className="text-body-small text-ember-text font-semibold hover:underline">
              Jump to line
            </button>
          </div>
        )}
      </div>

      {/* Run Pipeline Modal */}
      <Modal
        open={showRunPipeline}
        onClose={handleCloseRunModal}
        title={runStep === 1 ? "Run pipeline" : "Running pipeline"}
        step={runStep === 1 ? { current: 1, total: 2 } : undefined}
      >
        {/* Step 1: Confirm */}
        {runStep === 1 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Run the full pipeline: profile, sweep, gate check, and promote the winner.
            </p>

            {/* Pipeline info */}
            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pipeline</span>
                  <span className="text-body-strong text-ink">{pipelineName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Branch</span>
                  <span className="text-body text-ink">{pipeline.branch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Base</span>
                  <span className="text-body text-ink">{pipeline.base}</span>
                </div>
              </div>
            </Card>

            {/* Commit options (only if unsaved changes) */}
            {hasUnsavedChanges && (
              <div>
                <label className="text-label-mono text-muted block mb-2">UNSAVED CHANGES</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setCommitOption("commit-and-run")}
                    className={`w-full p-3 rounded-sm border text-left transition-all ${
                      commitOption === "commit-and-run"
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-card hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-body-strong text-ink">Commit and run</p>
                        <p className="text-body-small text-muted">Save your changes before running</p>
                      </div>
                      {commitOption === "commit-and-run" && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                  <button
                    onClick={() => setCommitOption("run-last-commit")}
                    className={`w-full p-3 rounded-sm border text-left transition-all ${
                      commitOption === "run-last-commit"
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-card hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-body-strong text-ink">Run the last commit</p>
                        <p className="text-body-small text-muted">Discard changes and run the saved version</p>
                      </div>
                      {commitOption === "run-last-commit" && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Options */}
            <div className="flex items-center justify-between py-3 border-t border-line">
              <div>
                <p className="text-body-strong text-ink">Stop after the gate</p>
                <p className="text-body-small text-muted">Don't promote automatically</p>
              </div>
              <Toggle checked={stopAfterGate} onChange={(val) => setStopAfterGate(val)} />
            </div>

            <ModalFooter onCancel={handleCloseRunModal}>
              <Button variant="ember" icon={Play} onClick={handleStartRun}>
                Run pipeline
              </Button>
            </ModalFooter>
          </div>
        )}

        {/* Step 2: Running */}
        {runStep === 2 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              {isRunning
                ? "Pipeline is running. You can close this and check progress later."
                : "Pipeline completed successfully."}
            </p>

            {/* Progress steps */}
            <div className="space-y-3">
              {runSteps.map((step, index) => {
                // Skip promote if stopAfterGate is true
                if (step.id === "promote" && stopAfterGate) return null;

                return (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className="w-6 h-6 flex items-center justify-center">
                      {step.status === "done" && (
                        <div className="w-5 h-5 rounded-full bg-healthy flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                      {step.status === "running" && (
                        <Loader2 size={20} className="text-ember animate-spin" />
                      )}
                      {step.status === "pending" && (
                        <Circle size={20} className="text-line" />
                      )}
                      {step.status === "failed" && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <span className="text-white text-xs">!</span>
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-body ${
                        step.status === "done"
                          ? "text-ink"
                          : step.status === "running"
                          ? "text-ink font-semibold"
                          : "text-muted"
                      }`}
                    >
                      {step.label}
                    </span>
                    {step.status === "running" && (
                      <Badge tone="promoted">Running</Badge>
                    )}
                    {step.status === "done" && index === 3 && (
                      <Badge tone="healthy">Passed</Badge>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Result summary (when done) */}
            {!isRunning && runSteps.every((s) => s.status === "done" || (s.id === "promote" && stopAfterGate)) && (
              <Card className="bg-healthy-tint border-healthy/20">
                <div className="space-y-2">
                  <p className="text-body-strong text-healthy">Pipeline completed</p>
                  <p className="text-body text-ink">
                    Winner: <strong>fp8 + spec decode · L40S</strong>
                  </p>
                  <p className="text-body-small text-muted">
                    $0.33 per 1M tokens · p95 361ms · quality 99.2%
                  </p>
                </div>
              </Card>
            )}

            <ModalFooter>
              {isRunning ? (
                <Button variant="secondary" onClick={handleCloseRunModal}>
                  Close (keep running)
                </Button>
              ) : (
                <Button variant="primary" onClick={handleCloseRunModal}>
                  Done
                </Button>
              )}
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Validate Modal */}
      <Modal
        open={showValidate}
        onClose={() => setShowValidate(false)}
        title="Validate pipeline"
      >
        <div className="space-y-4">
          {isValidating ? (
            <div className="py-8 text-center">
              <Loader2 size={32} className="mx-auto mb-4 text-ember animate-spin" />
              <p className="text-body text-muted">Validating pipeline spec...</p>
            </div>
          ) : validateResult === "success" ? (
            <>
              <div className="py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
                  <Check size={24} className="text-white" />
                </div>
                <p className="text-body-strong text-ink">Pipeline is valid</p>
                <p className="text-body-small text-muted mt-1">
                  Schema valid, gate enforced, ready to run
                </p>
              </div>
              <Card className="bg-panel">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Schema</span>
                    <Badge tone="healthy">Valid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Gate</span>
                    <Badge tone="healthy">Enforced</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Estimated cost</span>
                    <span className="text-body text-ink">~$24</span>
                  </div>
                </div>
              </Card>
            </>
          ) : validateResult === "error" ? (
            <>
              <div className="py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-ember mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white text-xl">!</span>
                </div>
                <p className="text-body-strong text-ink">Validation failed</p>
                <p className="text-body-small text-muted mt-1">
                  Fix the errors before running
                </p>
              </div>
              <Card className="bg-ember-tint border-ember/20">
                <p className="text-body text-ember-text">
                  Line {parseError?.line}: {parseError?.message}
                </p>
              </Card>
            </>
          ) : null}
        </div>

        <ModalFooter onCancel={() => setShowValidate(false)}>
          {!isValidating && (
            <Button variant="primary" onClick={() => setShowValidate(false)}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Open PR Modal */}
      <Modal
        open={showOpenPR}
        onClose={() => setShowOpenPR(false)}
        title="Open pull request"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Create a pull request with your changes. This will run validation checks automatically.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">PR title</label>
            <input
              type="text"
              value={prTitle}
              onChange={(e) => setPrTitle(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Branch</span>
                <span className="text-body text-ink">{pipeline.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Base</span>
                <span className="text-body text-ink">{pipeline.base}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Changes</span>
                <span className="text-body text-ink">1 file modified</span>
              </div>
            </div>
          </Card>

          <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
            <p className="text-body text-healthy">
              Checks will run: revamak/validate, revamak/gate
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowOpenPR(false)}>
          <Button
            variant="primary"
            onClick={handleCreatePR}
            disabled={isCreatingPR || !prTitle}
          >
            {isCreatingPR ? "Creating..." : "Create pull request"}
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
