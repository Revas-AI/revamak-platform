"use client";

import { useState, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  Play,
  Plus,
  GitBranch,
  Check,
  Loader2,
  Circle,
  History,
  Settings,
  Shield,
  FileCode,
  Layers,
  Archive,
  Power,
  Trash2,
  GitCompare,
  HardDrive,
  Zap,
  AlertCircle,
  Cpu,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, EmptyState, Modal, ModalFooter, Button, Badge, Toggle, SectionHeader, DataTable } from "@/components/ui";
import {
  PipelineCanvas,
  YamlEditor,
  PipelineToolbar,
  LoraAdapterModal,
  UploadLoraModal,
  DeleteLoraModal,
  LoraAdapterDetailModal,
  GuardrailModal,
  TestGuardrailModal,
  DeleteGuardrailModal,
  GuardrailDetailModal,
  PromptTemplateModal,
  PreviewPromptModal,
  DeletePromptTemplateModal,
  PromptTemplateDetailModal,
  SweepSpaceModal,
  ExpandSweepModal,
  DeleteSweepSpaceModal,
  SweepSpaceDetailModal,
  WeightCacheTable,
  WarmCacheModal,
  InvalidateCacheModal,
} from "@/components/pipeline";
import { useShowEmpty } from "@/components/dev";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import {
  usePipelineBySlug,
  usePipelineVersions,
  useCurrentPipelineVersion,
  usePipelineSpec,
  useLoraAdapters,
  usePipelineGuardrails,
  usePipelinePromptTemplates,
  useSweepSpaces,
  useWeightCaches,
  createPipelineVersion,
  updatePipelineSpec,
  archivePipeline,
  activatePipeline,
  deletePipeline,
  setCurrentVersion,
  comparePipelineVersions,
  estimateMemory,
  warmCache,
  invalidateCache,
  useMutation,
  formatCacheSize,
  type Pipeline,
  type PipelineVersion,
  type PipelineSpec,
  type LoraAdapter,
  type Guardrail,
  type PromptTemplate,
  type SweepSpace,
  type WeightCache,
  type MemoryEstimate,
  type CreatePipelineVersionRequest,
} from "@/lib/api";
import { getRangeForNode, getNodeAtLine, parseYaml } from "@/lib/spec";

type ViewMode = "Canvas" | "Split" | "Code";
type TabId = "config" | "versions" | "lora" | "guardrails" | "prompts" | "sweeps" | "cache";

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

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "config", label: "Config", icon: Settings },
  { id: "versions", label: "Versions", icon: History },
  { id: "lora", label: "LoRA", icon: Layers },
  { id: "guardrails", label: "Guardrails", icon: Shield },
  { id: "prompts", label: "Prompts", icon: FileCode },
  { id: "sweeps", label: "Sweeps", icon: GitBranch },
  { id: "cache", label: "Cache", icon: HardDrive },
];

export function PipelinePageClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const showEmpty = useShowEmpty();
  const { currentWorkspace } = useWorkspace();
  const workspaceId = currentWorkspace?.id || "";

  const pipelineSlug = params.name as string;
  const initialView = (searchParams.get("view") as ViewMode) || "Split";
  const initialTab = (searchParams.get("tab") as TabId) || "config";

  // State
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const [viewMode, setViewMode] = useState<ViewMode>(initialView);
  const [yamlContent, setYamlContent] = useState("");
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [parseError, setParseError] = useState<{ message: string; line: number } | null>(null);

  // API data
  const { data: pipeline, isLoading: pipelineLoading, refetch: refetchPipeline } = usePipelineBySlug(
    workspaceId,
    pipelineSlug,
    { enabled: !!workspaceId && !!pipelineSlug }
  );

  const { data: versions, isLoading: versionsLoading, refetch: refetchVersions } = usePipelineVersions(
    workspaceId,
    pipeline?.id || "",
    { enabled: !!workspaceId && !!pipeline?.id }
  );

  const { data: currentVersion, refetch: refetchCurrentVersion } = useCurrentPipelineVersion(
    workspaceId,
    pipeline?.id || "",
    { enabled: !!workspaceId && !!pipeline?.id }
  );

  const { data: loraAdapters, isLoading: loraLoading, refetch: refetchLoraAdapters } = useLoraAdapters(workspaceId, { enabled: !!workspaceId });
  const { data: guardrails, isLoading: guardrailsLoading, refetch: refetchGuardrails } = usePipelineGuardrails(workspaceId, pipeline?.id || "", { enabled: !!workspaceId && !!pipeline?.id });
  const { data: prompts, isLoading: promptsLoading, refetch: refetchPrompts } = usePipelinePromptTemplates(workspaceId, pipeline?.id || "", { enabled: !!workspaceId && !!pipeline?.id });
  const { data: sweepSpaces, isLoading: sweepsLoading, refetch: refetchSweepSpaces } = useSweepSpaces(workspaceId, pipeline?.id || "", { enabled: !!workspaceId && !!pipeline?.id });
  const { data: weightCaches, isLoading: cachesLoading, refetch: refetchCaches } = useWeightCaches(workspaceId, undefined, { enabled: !!workspaceId });

  // Memory estimate state
  const [memoryEstimate, setMemoryEstimate] = useState<MemoryEstimate | null>(null);
  const [memoryLoading, setMemoryLoading] = useState(false);

  // Mutations
  const createVersionMutation = useMutation<PipelineVersion, CreatePipelineVersionRequest>((data) =>
    createPipelineVersion(workspaceId, pipeline?.id || "", data)
  );

  const archiveMutation = useMutation<Pipeline, void>(() =>
    archivePipeline(workspaceId, pipeline?.id || "")
  );

  const activateMutation = useMutation<Pipeline, void>(() =>
    activatePipeline(workspaceId, pipeline?.id || "")
  );

  // Run Pipeline modal state
  const [showRunPipeline, setShowRunPipeline] = useState(false);
  const [runStep, setRunStep] = useState(1);
  const [commitOption, setCommitOption] = useState<"commit-and-run" | "run-last-commit">("commit-and-run");
  const [stopAfterGate, setStopAfterGate] = useState(false);
  const [runSteps, setRunSteps] = useState<RunStep[]>(initialRunSteps);
  const [isRunning, setIsRunning] = useState(false);

  const hasUnsavedChanges = yamlContent !== "";

  // Validate modal state
  const [showValidate, setShowValidate] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validateResult, setValidateResult] = useState<"success" | "error" | null>(null);

  // Version modal state
  const [showCreateVersion, setShowCreateVersion] = useState(false);
  const [versionCommitMsg, setVersionCommitMsg] = useState("");
  const [showCompareVersions, setShowCompareVersions] = useState(false);
  const [compareVersions, setCompareVersions] = useState<[number, number] | null>(null);
  const [comparisonDiff, setComparisonDiff] = useState<string | null>(null);

  // Actions modal state
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  // LoRA adapter modal state
  const [showLoraModal, setShowLoraModal] = useState(false);
  const [showLoraUpload, setShowLoraUpload] = useState(false);
  const [showLoraDelete, setShowLoraDelete] = useState(false);
  const [showLoraDetail, setShowLoraDetail] = useState(false);
  const [selectedLoraAdapter, setSelectedLoraAdapter] = useState<LoraAdapter | null>(null);

  const handleLoraAdapterClick = (adapter: LoraAdapter) => {
    setSelectedLoraAdapter(adapter);
    setShowLoraDetail(true);
  };

  const handleLoraCreate = () => {
    setSelectedLoraAdapter(null);
    setShowLoraModal(true);
  };

  const handleLoraEdit = () => {
    setShowLoraDetail(false);
    setShowLoraModal(true);
  };

  const handleLoraUpload = () => {
    setShowLoraDetail(false);
    setShowLoraUpload(true);
  };

  const handleLoraDelete = () => {
    setShowLoraDetail(false);
    setShowLoraDelete(true);
  };

  const handleLoraSuccess = () => {
    refetchLoraAdapters();
  };

  // Guardrail modal state
  const [showGuardrailModal, setShowGuardrailModal] = useState(false);
  const [showGuardrailTest, setShowGuardrailTest] = useState(false);
  const [showGuardrailDelete, setShowGuardrailDelete] = useState(false);
  const [showGuardrailDetail, setShowGuardrailDetail] = useState(false);
  const [selectedGuardrail, setSelectedGuardrail] = useState<Guardrail | null>(null);

  const handleGuardrailClick = (guardrail: Guardrail) => {
    setSelectedGuardrail(guardrail);
    setShowGuardrailDetail(true);
  };

  const handleGuardrailCreate = () => {
    setSelectedGuardrail(null);
    setShowGuardrailModal(true);
  };

  const handleGuardrailEdit = () => {
    setShowGuardrailDetail(false);
    setShowGuardrailModal(true);
  };

  const handleGuardrailTest = () => {
    setShowGuardrailDetail(false);
    setShowGuardrailTest(true);
  };

  const handleGuardrailDelete = () => {
    setShowGuardrailDetail(false);
    setShowGuardrailDelete(true);
  };

  const handleGuardrailToggle = () => {
    refetchGuardrails();
  };

  const handleGuardrailSuccess = () => {
    refetchGuardrails();
  };

  // Prompt template modal state
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [showPromptDelete, setShowPromptDelete] = useState(false);
  const [showPromptDetail, setShowPromptDetail] = useState(false);
  const [selectedPromptTemplate, setSelectedPromptTemplate] = useState<PromptTemplate | null>(null);

  const handlePromptTemplateClick = (template: PromptTemplate) => {
    setSelectedPromptTemplate(template);
    setShowPromptDetail(true);
  };

  const handlePromptCreate = () => {
    setSelectedPromptTemplate(null);
    setShowPromptModal(true);
  };

  const handlePromptEdit = () => {
    setShowPromptDetail(false);
    setShowPromptModal(true);
  };

  const handlePromptPreview = () => {
    setShowPromptDetail(false);
    setShowPromptPreview(true);
  };

  const handlePromptDelete = () => {
    setShowPromptDetail(false);
    setShowPromptDelete(true);
  };

  const handlePromptSuccess = () => {
    refetchPrompts();
  };

  // Sweep space modal state
  const [showSweepModal, setShowSweepModal] = useState(false);
  const [showSweepExpand, setShowSweepExpand] = useState(false);
  const [showSweepDelete, setShowSweepDelete] = useState(false);
  const [showSweepDetail, setShowSweepDetail] = useState(false);
  const [selectedSweepSpace, setSelectedSweepSpace] = useState<SweepSpace | null>(null);

  const handleSweepSpaceClick = (space: SweepSpace) => {
    setSelectedSweepSpace(space);
    setShowSweepDetail(true);
  };

  const handleSweepCreate = () => {
    setSelectedSweepSpace(null);
    setShowSweepModal(true);
  };

  const handleSweepEdit = () => {
    setShowSweepDetail(false);
    setShowSweepModal(true);
  };

  const handleSweepExpand = () => {
    setShowSweepDetail(false);
    setShowSweepExpand(true);
  };

  const handleSweepDelete = () => {
    setShowSweepDetail(false);
    setShowSweepDelete(true);
  };

  const handleSweepSuccess = () => {
    refetchSweepSpaces();
  };

  // Weight cache modal state
  const [showWarmCache, setShowWarmCache] = useState(false);
  const [showInvalidateCache, setShowInvalidateCache] = useState(false);
  const [selectedCache, setSelectedCache] = useState<WeightCache | null>(null);
  const [warmingTargets, setWarmingTargets] = useState<Set<string>>(new Set());
  const [invalidatingTargets, setInvalidatingTargets] = useState<Set<string>>(new Set());

  // Filter caches for this pipeline
  const pipelineCaches = useMemo(() => {
    if (!weightCaches || !pipeline?.id) return [];
    return weightCaches.filter(c => c.pipeline_id === pipeline.id);
  }, [weightCaches, pipeline?.id]);

  const handleWarmCache = async (targetId: string) => {
    if (!pipeline?.id) return;
    setWarmingTargets(prev => new Set(prev).add(targetId));
    try {
      await warmCache(workspaceId, pipeline.id, targetId);
      refetchCaches();
    } catch (err) {
      console.error("Failed to warm cache:", err);
    } finally {
      setWarmingTargets(prev => {
        const next = new Set(prev);
        next.delete(targetId);
        return next;
      });
    }
  };

  const handleInvalidateCache = async (targetId: string) => {
    if (!pipeline?.id) return;
    setInvalidatingTargets(prev => new Set(prev).add(targetId));
    try {
      await invalidateCache(workspaceId, pipeline.id, targetId);
      refetchCaches();
    } catch (err) {
      console.error("Failed to invalidate cache:", err);
    } finally {
      setInvalidatingTargets(prev => {
        const next = new Set(prev);
        next.delete(targetId);
        return next;
      });
    }
  };

  const handleCacheSuccess = () => {
    refetchCaches();
  };

  // Delete pipeline modal state
  const [showDeletePipeline, setShowDeletePipeline] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeletePipeline = async () => {
    if (!pipeline?.id) return;
    setIsDeleting(true);
    try {
      await deletePipeline(workspaceId, pipeline.id);
      // Redirect to pipelines list after deletion
      window.location.href = "/pipelines";
    } catch (err) {
      console.error("Failed to delete pipeline:", err);
      setIsDeleting(false);
    }
  };

  // Load memory estimate
  const loadMemoryEstimate = useCallback(async () => {
    if (!pipeline?.id) return;
    setMemoryLoading(true);
    try {
      const estimate = await estimateMemory(workspaceId, pipeline.id);
      setMemoryEstimate(estimate);
    } catch (err) {
      console.error("Failed to load memory estimate:", err);
    } finally {
      setMemoryLoading(false);
    }
  }, [workspaceId, pipeline?.id]);

  const handleValidate = async () => {
    setShowValidate(true);
    setIsValidating(true);
    setValidateResult(null);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsValidating(false);
    setValidateResult(parseError ? "error" : "success");
  };

  // Open PR modal state
  const [showOpenPR, setShowOpenPR] = useState(false);
  const [prTitle, setPrTitle] = useState("");
  const [isCreatingPR, setIsCreatingPR] = useState(false);

  const handleOpenPR = () => {
    setPrTitle(`Update ${pipelineSlug} config`);
    setShowOpenPR(true);
  };

  const handleCreatePR = async () => {
    setIsCreatingPR(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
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

  const handleCreateVersion = async () => {
    try {
      await createVersionMutation.mutate({
        spec: { yaml: yamlContent },
        commit_msg: versionCommitMsg,
      });
      setShowCreateVersion(false);
      setVersionCommitMsg("");
      refetchVersions();
      refetchCurrentVersion();
    } catch {
      // Error handled by mutation
    }
  };

  const handleCompareVersions = async (v1: number, v2: number) => {
    setCompareVersions([v1, v2]);
    setShowCompareVersions(true);
    try {
      const result = await comparePipelineVersions(workspaceId, pipeline?.id || "", v1, v2);
      setComparisonDiff(result.diff);
    } catch {
      setComparisonDiff("Failed to load comparison");
    }
  };

  const handleSetCurrentVersion = async (version: number) => {
    try {
      await setCurrentVersion(workspaceId, pipeline?.id || "", version);
      refetchPipeline();
      refetchCurrentVersion();
    } catch {
      // Error handling
    }
  };

  const handleArchive = async () => {
    try {
      await archiveMutation.mutate();
      refetchPipeline();
    } catch {
      // Error handling
    }
  };

  const handleActivate = async () => {
    try {
      await activateMutation.mutate();
      refetchPipeline();
    } catch {
      // Error handling
    }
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

  const handleYamlChange = useCallback((newContent: string) => {
    setYamlContent(newContent);
  }, []);

  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNode(nodeId);
  }, []);

  const handleCursorLineChange = useCallback((line: number) => {
    const nodeId = getNodeAtLine(yamlContent, line);
    if (nodeId && nodeId !== selectedNode) {
      setSelectedNode(nodeId);
    }
  }, [yamlContent, selectedNode]);

  const syncStatus = parseError ? "invalid" : hasUnsavedChanges ? "unsaved" : "synced";

  const caption = selectedNode
    ? `Selected: ${selectedNode.charAt(0).toUpperCase() + selectedNode.slice(1)} → lines ${highlightLines?.start}–${highlightLines?.end}`
    : "Click a node or place your cursor in the YAML to select";

  // Get display values
  const pipelineName = pipeline?.name || pipelineSlug;
  const pipelineStatus = pipeline?.status || "draft";
  const pipelineBranch = "main"; // TODO: Get from pipeline or spec
  const pipelineBase = "main";

  // Loading state
  if (pipelineLoading) {
    return (
      <AppShell section="OPTIMIZE · PIPELINES" title="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-muted" />
        </div>
      </AppShell>
    );
  }

  // Empty state
  if (showEmpty) {
    return (
      <AppShell
        section="OPTIMIZE · PIPELINES"
        title={pipelineName}
        action={{ label: "Run pipeline", icon: Play, onClick: handleRunPipeline }}
      >
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <PipelineToolbar
            pipelineName={pipelineName}
            branch={pipelineBranch}
            base={pipelineBase}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            syncStatus="synced"
            onValidate={handleValidate}
            onOpenPR={handleOpenPR}
          />

          <div className="flex-1 p-4">
            <Card className="h-full flex items-center justify-center">
              <EmptyState
                icon={GitBranch}
                title="No steps in this pipeline"
                description="Add your first step to define your model config."
                action={{ label: "Add first step", icon: Plus }}
                secondaryAction={{ label: "Import from YAML" }}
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
        {/* Pipeline Info Bar */}
        <div className="px-4 py-3 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Badge tone={pipelineStatus === "active" ? "healthy" : pipelineStatus === "archived" ? "neutral" : "promoted"}>
              {pipelineStatus.charAt(0).toUpperCase() + pipelineStatus.slice(1)}
            </Badge>
            {pipeline && (
              <>
                <span className="text-body-small text-muted">
                  {pipeline.base_model} · {pipeline.quantization}
                </span>
                <span className="text-body-small text-muted">
                  v{pipeline.current_version}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {pipelineStatus === "draft" && (
              <Button variant="secondary" icon={Power} onClick={handleActivate}>
                Activate
              </Button>
            )}
            {pipelineStatus === "active" && (
              <Button variant="secondary" icon={Archive} onClick={handleArchive}>
                Archive
              </Button>
            )}
            {pipelineStatus === "archived" && (
              <>
                <Button variant="secondary" icon={Power} onClick={handleActivate}>
                  Reactivate
                </Button>
                <Button variant="ember" icon={Trash2} onClick={() => setShowDeletePipeline(true)}>
                  Delete
                </Button>
              </>
            )}
            <Button
              variant="secondary"
              icon={Plus}
              onClick={() => setShowCreateVersion(true)}
            >
              New version
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 border-b border-line">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-body-small border-b-2 transition-colors ${
                    isActive
                      ? "border-ember text-ember-text"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "config" && (
          <>
            {/* Toolbar */}
            <PipelineToolbar
              pipelineName={pipelineName}
              branch={pipelineBranch}
              base={pipelineBase}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              syncStatus={syncStatus}
              errorLine={parseError?.line}
              onValidate={handleValidate}
              onOpenPR={handleOpenPR}
            />

            {/* Main content */}
            <div className="flex-1 flex gap-4 p-4 overflow-hidden">
              {(viewMode === "Canvas" || viewMode === "Split") && (
                <div className={`${viewMode === "Split" ? "flex-1" : "w-full"} h-full`}>
                  <PipelineCanvas
                    pipelineNodes={[]}
                    pipelineEdges={[]}
                    layout={{}}
                    selectedNode={selectedNode}
                    onNodeSelect={handleNodeSelect}
                    dimmed={!!parseError}
                  />
                </div>
              )}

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

            <div className="px-4 pb-4">
              <p className="text-body-small text-muted">{caption}</p>
            </div>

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
          </>
        )}

        {activeTab === "versions" && (
          <div className="flex-1 p-4 overflow-auto">
            <Card>
              <SectionHeader
                title="Version history"
                subtitle={`${versions?.length || 0} versions`}
                trailing={
                  <Button variant="secondary" icon={Plus} onClick={() => setShowCreateVersion(true)}>
                    New version
                  </Button>
                }
              />

              {versionsLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : !versions || versions.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={History}
                    title="No versions yet"
                    description="Create your first version to start tracking changes."
                    action={{
                      label: "Create version",
                      icon: Plus,
                      onClick: () => setShowCreateVersion(true),
                    }}
                  />
                </div>
              ) : (
                <VersionsTable
                  versions={versions}
                  currentVersion={pipeline?.current_version || 1}
                  onCompare={handleCompareVersions}
                  onSetCurrent={handleSetCurrentVersion}
                />
              )}
            </Card>
          </div>
        )}

        {activeTab === "lora" && (
          <div className="flex-1 p-4 overflow-auto">
            <Card>
              <SectionHeader
                title="LoRA Adapters"
                subtitle={`${loraAdapters?.length || 0} adapters`}
                trailing={
                  <Button variant="secondary" icon={Plus} onClick={handleLoraCreate}>
                    Add adapter
                  </Button>
                }
              />
              {loraLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : !loraAdapters || loraAdapters.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={Layers}
                    title="No LoRA adapters"
                    description="LoRA adapters let you fine-tune model behavior without retraining the full model."
                    action={{
                      label: "Create adapter",
                      icon: Plus,
                      onClick: handleLoraCreate,
                    }}
                  />
                </div>
              ) : (
                <LoraAdaptersTable
                  adapters={loraAdapters}
                  onRowClick={handleLoraAdapterClick}
                />
              )}
            </Card>
          </div>
        )}

        {activeTab === "guardrails" && (
          <div className="flex-1 p-4 overflow-auto">
            <Card>
              <SectionHeader
                title="Guardrails"
                subtitle={guardrails ? `${guardrails.filter(g => g.enabled).length} active of ${guardrails.length}` : "0 guardrails"}
                trailing={
                  <Button variant="secondary" icon={Plus} onClick={handleGuardrailCreate}>
                    Add guardrail
                  </Button>
                }
              />
              {guardrailsLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : !guardrails || guardrails.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={Shield}
                    title="No guardrails"
                    description="Guardrails help protect your pipeline by filtering harmful content and detecting PII."
                    action={{
                      label: "Create guardrail",
                      icon: Plus,
                      onClick: handleGuardrailCreate,
                    }}
                  />
                </div>
              ) : (
                <GuardrailsTable
                  guardrails={guardrails}
                  onRowClick={handleGuardrailClick}
                />
              )}
            </Card>
          </div>
        )}

        {activeTab === "prompts" && (
          <div className="flex-1 p-4 overflow-auto">
            <Card>
              <SectionHeader
                title="Prompt Templates"
                subtitle={prompts ? `${prompts.filter(t => t.is_active).length} active of ${prompts.length}` : "0 templates"}
                trailing={
                  <Button variant="secondary" icon={Plus} onClick={handlePromptCreate}>
                    Add template
                  </Button>
                }
              />
              {promptsLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : !prompts || prompts.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={FileCode}
                    title="No prompt templates"
                    description="Prompt templates let you define reusable prompts with variables for your pipeline."
                    action={{
                      label: "Create template",
                      icon: Plus,
                      onClick: handlePromptCreate,
                    }}
                  />
                </div>
              ) : (
                <PromptTemplatesTable
                  templates={prompts}
                  onRowClick={handlePromptTemplateClick}
                />
              )}
            </Card>
          </div>
        )}

        {activeTab === "sweeps" && (
          <div className="flex-1 p-4 overflow-auto">
            <Card>
              <SectionHeader
                title="Sweep Spaces"
                subtitle={`${sweepSpaces?.length || 0} spaces`}
                trailing={
                  <Button variant="secondary" icon={Plus} onClick={handleSweepCreate}>
                    Add sweep space
                  </Button>
                }
              />
              {sweepsLoading ? (
                <TableSkeleton rows={2} columns={4} />
              ) : !sweepSpaces || sweepSpaces.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={GitBranch}
                    title="No sweep spaces"
                    description="Sweep spaces define hyperparameter search configurations for your pipeline."
                    action={{
                      label: "Create sweep space",
                      icon: Plus,
                      onClick: handleSweepCreate,
                    }}
                  />
                </div>
              ) : (
                <SweepSpacesTable
                  sweepSpaces={sweepSpaces}
                  onRowClick={handleSweepSpaceClick}
                />
              )}
            </Card>
          </div>
        )}

        {activeTab === "cache" && (
          <div className="flex-1 p-4 overflow-auto">
            {/* Memory Estimate Card */}
            <Card className="mb-4">
              <SectionHeader
                title="Memory Estimate"
                subtitle="Estimated GPU memory requirements"
                trailing={
                  <Button
                    variant="secondary"
                    icon={Cpu}
                    onClick={loadMemoryEstimate}
                    disabled={memoryLoading}
                  >
                    {memoryLoading ? "Loading..." : "Calculate"}
                  </Button>
                }
              />
              {memoryEstimate ? (
                <div className="p-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-panel rounded-sm">
                      <p className="text-body-small text-muted mb-1">Total Memory</p>
                      <p className="text-heading-2 text-ember-text">
                        {memoryEstimate.memory_gb.toFixed(1)} GB
                      </p>
                    </div>
                    <div className="p-4 bg-panel rounded-sm">
                      <p className="text-body-small text-muted mb-1">Quantization Multiplier</p>
                      <p className="text-heading-2 text-ink">
                        {memoryEstimate.quantization_multiplier}x
                      </p>
                    </div>
                    <div className="p-4 bg-panel rounded-sm">
                      <p className="text-body-small text-muted mb-1">Recommended GPU</p>
                      <p className="text-heading-2 text-ink">
                        {memoryEstimate.recommended_gpu || "—"}
                      </p>
                    </div>
                  </div>
                  <p className="text-body-small text-muted mt-3">
                    Raw memory: {formatCacheSize(memoryEstimate.memory_bytes)}
                  </p>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Cpu size={32} className="mx-auto mb-2 text-muted" />
                  <p className="text-body text-muted">Click "Calculate" to estimate memory requirements</p>
                </div>
              )}
            </Card>

            {/* Weight Caches Card */}
            <Card>
              <SectionHeader
                title="Weight Caches"
                subtitle={`${pipelineCaches.length} cached targets`}
                trailing={
                  <Button
                    variant="secondary"
                    icon={Zap}
                    onClick={() => {
                      if (pipeline?.id) {
                        handleWarmCache(pipeline.id);
                      }
                    }}
                    disabled={!pipeline?.id || warmingTargets.has(pipeline?.id || "")}
                  >
                    Warm all
                  </Button>
                }
              />
              {cachesLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : pipelineCaches.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={HardDrive}
                    title="No cached weights"
                    description="Model weights will be cached automatically when the pipeline runs. You can also warm the cache manually."
                    action={{
                      label: "Warm cache",
                      icon: Zap,
                      onClick: () => {
                        if (pipeline?.id) {
                          handleWarmCache(pipeline.id);
                        }
                      },
                    }}
                  />
                </div>
              ) : (
                <WeightCacheTable
                  workspaceId={workspaceId}
                  pipelineId={pipeline?.id || ""}
                  caches={pipelineCaches}
                  isLoading={cachesLoading}
                  onWarm={handleWarmCache}
                  onInvalidate={handleInvalidateCache}
                  warmingTargets={warmingTargets}
                  invalidatingTargets={invalidatingTargets}
                />
              )}
            </Card>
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
        {runStep === 1 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Run the full pipeline: profile, sweep, gate check, and promote the winner.
            </p>

            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pipeline</span>
                  <span className="text-body-strong text-ink">{pipelineName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Branch</span>
                  <span className="text-body text-ink">{pipelineBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Base</span>
                  <span className="text-body text-ink">{pipelineBase}</span>
                </div>
              </div>
            </Card>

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
                        <p className="text-body-small text-muted">Discard changes and run saved version</p>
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

            <div className="flex items-center justify-between py-3 border-t border-line">
              <div>
                <p className="text-body-strong text-ink">Stop after the gate</p>
                <p className="text-body-small text-muted">Don't promote automatically</p>
              </div>
              <Toggle checked={stopAfterGate} onChange={setStopAfterGate} />
            </div>

            <ModalFooter onCancel={handleCloseRunModal}>
              <Button variant="ember" icon={Play} onClick={handleStartRun}>
                Run pipeline
              </Button>
            </ModalFooter>
          </div>
        )}

        {runStep === 2 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              {isRunning
                ? "Pipeline is running. You can close this and check progress later."
                : "Pipeline completed successfully."}
            </p>

            <div className="space-y-3">
              {runSteps.map((step, index) => {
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
                    {step.status === "running" && <Badge tone="promoted">Running</Badge>}
                    {step.status === "done" && index === 3 && <Badge tone="healthy">Passed</Badge>}
                  </div>
                );
              })}
            </div>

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
      <Modal open={showValidate} onClose={() => setShowValidate(false)} title="Validate pipeline">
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
                <p className="text-body-small text-muted mt-1">Fix the errors before running</p>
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
      <Modal open={showOpenPR} onClose={() => setShowOpenPR(false)} title="Open pull request">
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
                <span className="text-body text-ink">{pipelineBranch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Base</span>
                <span className="text-body text-ink">{pipelineBase}</span>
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

      {/* Create Version Modal */}
      <Modal open={showCreateVersion} onClose={() => setShowCreateVersion(false)} title="Create new version">
        <div className="space-y-4">
          <p className="text-body text-muted">
            Create a new version of this pipeline with the current configuration.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">Commit message</label>
            <textarea
              value={versionCommitMsg}
              onChange={(e) => setVersionCommitMsg(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
              rows={3}
              placeholder="Describe what changed in this version..."
            />
          </div>

          {createVersionMutation.error && (
            <div className="p-3 bg-ember-tint border border-ember rounded-sm">
              <p className="text-body text-ember-text">{createVersionMutation.error.message}</p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowCreateVersion(false)}>
          <Button
            variant="primary"
            onClick={handleCreateVersion}
            disabled={createVersionMutation.isLoading || !versionCommitMsg}
          >
            {createVersionMutation.isLoading ? "Creating..." : "Create version"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Compare Versions Modal */}
      <Modal
        open={showCompareVersions}
        onClose={() => setShowCompareVersions(false)}
        title={`Compare v${compareVersions?.[0]} → v${compareVersions?.[1]}`}
        size="large"
      >
        <div className="space-y-4">
          {comparisonDiff === null ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-muted" />
            </div>
          ) : (
            <pre className="p-4 bg-panel rounded-sm text-body-small font-mono overflow-x-auto whitespace-pre-wrap">
              {comparisonDiff}
            </pre>
          )}
        </div>

        <ModalFooter onCancel={() => setShowCompareVersions(false)}>
          <Button variant="primary" onClick={() => setShowCompareVersions(false)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>

      {/* LoRA Adapter Modals */}
      <LoraAdapterModal
        open={showLoraModal}
        onClose={() => {
          setShowLoraModal(false);
          setSelectedLoraAdapter(null);
        }}
        workspaceId={workspaceId}
        adapter={selectedLoraAdapter}
        onSuccess={handleLoraSuccess}
      />

      {selectedLoraAdapter && (
        <>
          <UploadLoraModal
            open={showLoraUpload}
            onClose={() => setShowLoraUpload(false)}
            workspaceId={workspaceId}
            adapter={selectedLoraAdapter}
            onSuccess={handleLoraSuccess}
          />

          <DeleteLoraModal
            open={showLoraDelete}
            onClose={() => setShowLoraDelete(false)}
            workspaceId={workspaceId}
            adapter={selectedLoraAdapter}
            onSuccess={handleLoraSuccess}
          />

          <LoraAdapterDetailModal
            open={showLoraDetail}
            onClose={() => {
              setShowLoraDetail(false);
              setSelectedLoraAdapter(null);
            }}
            workspaceId={workspaceId}
            adapter={selectedLoraAdapter}
            onEdit={handleLoraEdit}
            onUpload={handleLoraUpload}
            onDelete={handleLoraDelete}
          />
        </>
      )}

      {/* Guardrail Modals */}
      <GuardrailModal
        open={showGuardrailModal}
        onClose={() => {
          setShowGuardrailModal(false);
          setSelectedGuardrail(null);
        }}
        workspaceId={workspaceId}
        pipelineId={pipeline?.id}
        guardrail={selectedGuardrail}
        onSuccess={handleGuardrailSuccess}
      />

      {selectedGuardrail && (
        <>
          <TestGuardrailModal
            open={showGuardrailTest}
            onClose={() => setShowGuardrailTest(false)}
            workspaceId={workspaceId}
            guardrail={selectedGuardrail}
          />

          <DeleteGuardrailModal
            open={showGuardrailDelete}
            onClose={() => setShowGuardrailDelete(false)}
            workspaceId={workspaceId}
            guardrail={selectedGuardrail}
            onSuccess={handleGuardrailSuccess}
          />

          <GuardrailDetailModal
            open={showGuardrailDetail}
            onClose={() => {
              setShowGuardrailDetail(false);
              setSelectedGuardrail(null);
            }}
            workspaceId={workspaceId}
            guardrail={selectedGuardrail}
            onEdit={handleGuardrailEdit}
            onTest={handleGuardrailTest}
            onDelete={handleGuardrailDelete}
            onToggle={handleGuardrailToggle}
          />
        </>
      )}

      {/* Prompt Template Modals */}
      <PromptTemplateModal
        open={showPromptModal}
        onClose={() => {
          setShowPromptModal(false);
          setSelectedPromptTemplate(null);
        }}
        workspaceId={workspaceId}
        pipelineId={pipeline?.id}
        template={selectedPromptTemplate}
        onSuccess={handlePromptSuccess}
      />

      {selectedPromptTemplate && (
        <>
          <PreviewPromptModal
            open={showPromptPreview}
            onClose={() => setShowPromptPreview(false)}
            workspaceId={workspaceId}
            template={selectedPromptTemplate}
          />

          <DeletePromptTemplateModal
            open={showPromptDelete}
            onClose={() => setShowPromptDelete(false)}
            workspaceId={workspaceId}
            template={selectedPromptTemplate}
            onSuccess={handlePromptSuccess}
          />

          <PromptTemplateDetailModal
            open={showPromptDetail}
            onClose={() => {
              setShowPromptDetail(false);
              setSelectedPromptTemplate(null);
            }}
            workspaceId={workspaceId}
            template={selectedPromptTemplate}
            onEdit={handlePromptEdit}
            onPreview={handlePromptPreview}
            onDelete={handlePromptDelete}
          />
        </>
      )}

      {/* Sweep Space Modals */}
      <SweepSpaceModal
        open={showSweepModal}
        onClose={() => {
          setShowSweepModal(false);
          setSelectedSweepSpace(null);
        }}
        workspaceId={workspaceId}
        pipelineId={pipeline?.id || ""}
        sweepSpace={selectedSweepSpace}
        onSuccess={handleSweepSuccess}
      />

      {selectedSweepSpace && (
        <>
          <ExpandSweepModal
            open={showSweepExpand}
            onClose={() => setShowSweepExpand(false)}
            sweepSpace={selectedSweepSpace}
          />

          <DeleteSweepSpaceModal
            open={showSweepDelete}
            onClose={() => setShowSweepDelete(false)}
            sweepSpace={selectedSweepSpace}
            onSuccess={handleSweepSuccess}
          />

          <SweepSpaceDetailModal
            open={showSweepDetail}
            onClose={() => {
              setShowSweepDetail(false);
              setSelectedSweepSpace(null);
            }}
            sweepSpace={selectedSweepSpace}
            onEdit={handleSweepEdit}
            onExpand={handleSweepExpand}
            onDelete={handleSweepDelete}
          />
        </>
      )}

      {/* Weight Cache Modals */}
      {selectedCache && (
        <>
          <WarmCacheModal
            open={showWarmCache}
            onClose={() => {
              setShowWarmCache(false);
              setSelectedCache(null);
            }}
            workspaceId={workspaceId}
            pipelineId={pipeline?.id || ""}
            cache={selectedCache}
            onSuccess={handleCacheSuccess}
          />

          <InvalidateCacheModal
            open={showInvalidateCache}
            onClose={() => {
              setShowInvalidateCache(false);
              setSelectedCache(null);
            }}
            workspaceId={workspaceId}
            pipelineId={pipeline?.id || ""}
            cache={selectedCache}
            onSuccess={handleCacheSuccess}
          />
        </>
      )}

      {/* Delete Pipeline Confirmation Modal */}
      <Modal
        open={showDeletePipeline}
        onClose={() => setShowDeletePipeline(false)}
        title="Delete pipeline"
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            Are you sure you want to delete <strong>{pipeline?.name}</strong>?
          </p>

          <Card className="bg-ember-tint border-ember/20">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-body-strong text-ember-text">This action cannot be undone</p>
                <p className="text-body-small text-ember-text mt-1">
                  All versions, configurations, LoRA adapters, guardrails, prompt templates,
                  and sweep spaces associated with this pipeline will be permanently deleted.
                </p>
              </div>
            </div>
          </Card>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Pipeline</span>
                <span className="text-body text-ink">{pipeline?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Slug</span>
                <code className="text-body text-ink">{pipeline?.slug}</code>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Status</span>
                <Badge tone={pipeline?.status === "active" ? "healthy" : "neutral"}>
                  {pipeline?.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Versions</span>
                <span className="text-body text-ink">{versions?.length || 0}</span>
              </div>
            </div>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowDeletePipeline(false)}>
          <Button
            variant="ember"
            icon={Trash2}
            onClick={handleDeletePipeline}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete pipeline"
            )}
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}

// =====================
// Skeleton Loader
// =====================

function TableSkeleton({ rows, columns }: { rows: number; columns: number }) {
  return (
    <div className="animate-pulse">
      {/* Header */}
      <div className="flex gap-4 px-4 py-3 border-b border-line">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-4 bg-panel rounded flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 px-4 py-4 border-b border-line last:border-b-0">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="h-4 bg-panel rounded flex-1"
              style={{ maxWidth: colIndex === 0 ? "80px" : undefined }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// =====================
// Data Tables
// =====================

function VersionsTable({
  versions,
  currentVersion,
  onCompare,
  onSetCurrent,
}: {
  versions: PipelineVersion[];
  currentVersion: number;
  onCompare: (v1: number, v2: number) => void;
  onSetCurrent: (v: number) => void;
}) {
  return (
    <DataTable
      columns={[
        {
          key: "version",
          header: "Version",
          className: "w-24",
          render: (item) => (
            <div className="flex items-center gap-2">
              <span className="text-body-strong">v{item.version}</span>
              {item.version === currentVersion && <Badge tone="healthy">Current</Badge>}
            </div>
          ),
        },
        { key: "commit_msg", header: "Description" },
        { key: "created_by", header: "Author", className: "w-32" },
        {
          key: "created_at",
          header: "Created",
          className: "w-28",
          render: (item) => new Date(item.created_at).toLocaleDateString(),
        },
        {
          key: "actions",
          header: "",
          className: "w-32",
          render: (item) => (
            <div className="flex gap-2">
              {item.version !== currentVersion && (
                <button
                  onClick={() => onSetCurrent(item.version)}
                  className="text-body-small text-ember-text hover:underline"
                >
                  Set current
                </button>
              )}
              {item.version > 1 && (
                <button
                  onClick={() => onCompare(item.version - 1, item.version)}
                  className="text-body-small text-muted hover:text-ink"
                >
                  <GitCompare size={14} />
                </button>
              )}
            </div>
          ),
        },
      ]}
      data={versions}
      keyField="id"
    />
  );
}

function LoraAdaptersTable({
  adapters,
  onRowClick,
}: {
  adapters: LoraAdapter[];
  onRowClick: (adapter: LoraAdapter) => void;
}) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready":
        return <Badge tone="healthy">Ready</Badge>;
      case "uploading":
        return <Badge tone="promoted">Uploading</Badge>;
      case "validating":
        return <Badge tone="promoted">Validating</Badge>;
      case "failed":
        return <Badge tone="alert">Failed</Badge>;
      default:
        return <Badge tone="neutral">{status}</Badge>;
    }
  };

  return (
    <DataTable
      columns={[
        {
          key: "name",
          header: "Name",
          render: (item) => (
            <button
              onClick={() => onRowClick(item)}
              className="text-ember-text hover:underline text-left"
            >
              {item.name}
            </button>
          ),
        },
        { key: "base_model", header: "Base Model" },
        {
          key: "rank",
          header: "Rank",
          className: "w-20",
          render: (item) => item.rank,
        },
        {
          key: "target_modules",
          header: "Modules",
          render: (item) => (
            <span className="text-body-small text-muted">
              {item.target_modules?.join(", ") || "—"}
            </span>
          ),
        },
        {
          key: "status",
          header: "Status",
          className: "w-28",
          render: (item) => getStatusBadge(item.status),
        },
      ]}
      data={adapters}
      keyField="id"
    />
  );
}

function GuardrailsTable({
  guardrails,
  onRowClick,
}: {
  guardrails: Guardrail[];
  onRowClick: (guardrail: Guardrail) => void;
}) {
  const getKindLabel = (kind: string) => {
    const labels: Record<string, string> = {
      input_filter: "Input Filter",
      output_filter: "Output Filter",
      pii_redaction: "PII Redaction",
      content_moderation: "Content Moderation",
    };
    return labels[kind] || kind;
  };

  const getActionBadge = (action: string) => {
    const tones: Record<string, "alert" | "promoted" | "neutral"> = {
      block: "alert",
      warn: "promoted",
      redact: "neutral",
      log: "neutral",
    };
    return <Badge tone={tones[action] || "neutral"}>{action}</Badge>;
  };

  return (
    <DataTable
      columns={[
        {
          key: "name",
          header: "Name",
          render: (item) => (
            <button
              onClick={() => onRowClick(item)}
              className="text-ember-text hover:underline text-left"
            >
              {item.name}
            </button>
          ),
        },
        {
          key: "kind",
          header: "Type",
          render: (item) => getKindLabel(item.kind),
        },
        {
          key: "action",
          header: "Action",
          className: "w-24",
          render: (item) => getActionBadge(item.action),
        },
        {
          key: "priority",
          header: "Priority",
          className: "w-20",
          render: (item) => item.priority,
        },
        {
          key: "enabled",
          header: "Status",
          className: "w-24",
          render: (item) => (
            <Badge tone={item.enabled ? "healthy" : "neutral"}>
              {item.enabled ? "Enabled" : "Disabled"}
            </Badge>
          ),
        },
      ]}
      data={guardrails}
      keyField="id"
    />
  );
}

function PromptTemplatesTable({
  templates,
  onRowClick,
}: {
  templates: PromptTemplate[];
  onRowClick: (template: PromptTemplate) => void;
}) {
  return (
    <DataTable
      columns={[
        {
          key: "name",
          header: "Name",
          render: (item) => (
            <button
              onClick={() => onRowClick(item)}
              className="text-ember-text hover:underline text-left"
            >
              {item.name}
            </button>
          ),
        },
        { key: "description", header: "Description" },
        {
          key: "variables",
          header: "Variables",
          render: (item) => (
            <span className="text-body-small text-muted">
              {item.variables?.length || 0} variables
            </span>
          ),
        },
        {
          key: "version",
          header: "Version",
          className: "w-24",
          render: (item) => `v${item.version}`,
        },
        {
          key: "is_active",
          header: "Status",
          className: "w-24",
          render: (item) => (
            <Badge tone={item.is_active ? "healthy" : "neutral"}>
              {item.is_active ? "Active" : "Inactive"}
            </Badge>
          ),
        },
      ]}
      data={templates}
      keyField="id"
    />
  );
}

function SweepSpacesTable({
  sweepSpaces,
  onRowClick,
}: {
  sweepSpaces: SweepSpace[];
  onRowClick: (space: SweepSpace) => void;
}) {
  const getStrategyLabel = (strategy: string) => {
    const labels: Record<string, string> = {
      grid: "Grid",
      random: "Random",
      bayesian: "Bayesian",
    };
    return labels[strategy] || strategy;
  };

  const getConfigCount = (space: SweepSpace) => {
    const { parameters, strategy } = space;
    if (strategy !== "grid") return "—";

    let count = 1;
    Object.values(parameters).forEach((param) => {
      if (param.choices) {
        count *= param.choices.length;
      } else if (param.type === "range" && param.min !== undefined && param.max !== undefined) {
        const step = param.step || 1;
        count *= Math.floor((param.max - param.min) / step + 1);
      }
    });
    return count;
  };

  return (
    <DataTable
      columns={[
        {
          key: "name",
          header: "Name",
          render: (item) => (
            <button
              onClick={() => onRowClick(item)}
              className="text-ember-text hover:underline text-left"
            >
              {item.name}
            </button>
          ),
        },
        {
          key: "strategy",
          header: "Strategy",
          className: "w-24",
          render: (item) => (
            <Badge tone="neutral">{getStrategyLabel(item.strategy)}</Badge>
          ),
        },
        {
          key: "parameters",
          header: "Parameters",
          render: (item) => (
            <span className="text-body-small text-muted">
              {Object.keys(item.parameters).join(", ")}
            </span>
          ),
        },
        {
          key: "configs",
          header: "Configs",
          className: "w-24",
          render: (item) => getConfigCount(item),
        },
      ]}
      data={sweepSpaces}
      keyField="id"
    />
  );
}
