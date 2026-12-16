"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Database, Upload, Users, Shield, FileText, ChevronRight, Play, Clock, CheckCircle, XCircle, AlertCircle, FlaskConical, Eye, Download, Loader2 } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, SegmentedControl, EmptyState
} from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { evalDatasets, dataIntakes, labellingTasks, rubrics, safetyResults, evalRuns, reviewQueue, availableEvalModels, evalRubrics, type EvalRun, type ReviewItem } from "@/lib/mock";
import { EvalReportPDF } from "@/components/evals";

type TabValue = "runs" | "datasets" | "review" | "intake" | "labelling" | "rubrics" | "safety";

export default function EvalsPage() {
  const isEmpty = useShowEmpty();
  const [activeTab, setActiveTab] = useState<TabValue>("runs");
  const [showNewDataset, setShowNewDataset] = useState(false);
  const [showNewIntake, setShowNewIntake] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showNewRun, setShowNewRun] = useState(false);
  const [selectedRun, setSelectedRun] = useState<EvalRun | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);

  // Client-side date for relative time
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  // Form state for new dataset
  const [datasetName, setDatasetName] = useState("");
  const [datasetKind, setDatasetKind] = useState<"quality" | "safety">("quality");
  const [datasetTaskType, setDatasetTaskType] = useState("classification");

  // Form state for new eval run
  const [runName, setRunName] = useState("");
  const [runDataset, setRunDataset] = useState("");
  const [runModels, setRunModels] = useState<string[]>([]);
  const [runScoring, setRunScoring] = useState<string[]>(["llm_judge"]);
  const [runRubric, setRunRubric] = useState("accuracy-helpfulness-v1");

  // PDF generation state
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Generate and download PDF report
  const handleDownloadReport = useCallback(async (run: EvalRun) => {
    if (!run || run.status !== "completed") return;

    setIsGeneratingPdf(true);
    try {
      const blob = await pdf(<EvalReportPDF run={run} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `eval-report-${run.name.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    } finally {
      setIsGeneratingPdf(false);
    }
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

  const tabs: { value: TabValue; label: string }[] = [
    { value: "runs", label: "Runs" },
    { value: "datasets", label: "Datasets" },
    { value: "review", label: `Review (${reviewQueue.filter(r => r.action === "pending").length})` },
    { value: "intake", label: "Intake" },
    { value: "labelling", label: "Labelling" },
    { value: "rubrics", label: "Rubrics" },
    { value: "safety", label: "Safety" },
  ];

  const getActionForTab = () => {
    switch (activeTab) {
      case "runs":
        return { label: "New eval run", icon: Play, onClick: () => setShowNewRun(true) };
      case "datasets":
        return { label: "New dataset", icon: Plus, onClick: () => setShowNewDataset(true) };
      case "review":
        return undefined;
      case "intake":
        return { label: "Start intake", icon: Upload, onClick: () => setShowNewIntake(true) };
      case "labelling":
        return { label: "New task", icon: Users, onClick: () => setShowNewTask(true) };
      case "rubrics":
        return { label: "New rubric", icon: Plus, onClick: () => {} };
      default:
        return undefined;
    }
  };

  const getStatusIcon = (status: EvalRun["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={16} className="text-healthy" />;
      case "running":
        return <Clock size={16} className="text-ember animate-pulse" />;
      case "failed":
        return <XCircle size={16} className="text-ember-text" />;
      case "cancelled":
        return <XCircle size={16} className="text-muted" />;
      default:
        return <Clock size={16} className="text-muted" />;
    }
  };

  const getStatusBadge = (run: EvalRun) => {
    if (run.status === "completed" && run.results) {
      const topScore = Math.max(...run.results.map(r => r.passRate));
      if (topScore >= 90) return <Badge tone="healthy">Pass</Badge>;
      if (topScore >= 80) return <Badge tone="promoted">Review</Badge>;
      return <Badge tone="alert">Fail</Badge>;
    }
    if (run.status === "running") return <Badge tone="neutral">Running</Badge>;
    if (run.status === "failed") return <Badge tone="alert">Failed</Badge>;
    return <Badge tone="neutral">{run.status}</Badge>;
  };

  const toggleModel = (modelId: string) => {
    setRunModels(prev =>
      prev.includes(modelId)
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId]
    );
  };

  const toggleScoring = (method: string) => {
    setRunScoring(prev =>
      prev.includes(method)
        ? prev.filter(m => m !== method)
        : [...prev, method]
    );
  };

  // Stats for dashboard
  const completedRuns = evalRuns.filter(r => r.status === "completed");
  const passedRuns = completedRuns.filter(r => r.results && Math.max(...r.results.map(res => res.passRate)) >= 90);
  const avgScore = completedRuns.length > 0
    ? completedRuns.reduce((sum, r) => sum + (r.results?.[0]?.score || 0), 0) / completedRuns.length
    : 0;
  const pendingReviews = reviewQueue.filter(r => r.action === "pending").length;
  const urgentReviews = reviewQueue.filter(r => r.action === "pending" && r.priority === "urgent").length;

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Evals"
        action={{ label: "New eval run", icon: Play, onClick: () => setShowNewRun(true) }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={FlaskConical}
            title="No eval runs yet"
            description="Run evaluations to compare models, test prompts, and validate quality before deployment."
            action={{
              label: "New eval run",
              icon: Play,
              onClick: () => setShowNewRun(true),
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Evals"
      action={getActionForTab()}
    >
      <div className="space-y-6">
        {/* Stats cards */}
        {activeTab === "runs" && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <p className="text-label-mono text-muted">RUNS THIS WEEK</p>
              <p className="text-heading-section text-ink mt-1">{evalRuns.length}</p>
              <p className="text-body-small text-healthy mt-1">+{Math.floor(evalRuns.length * 0.3)} vs last</p>
            </Card>
            <Card className="p-4">
              <p className="text-label-mono text-muted">PASS RATE</p>
              <p className="text-heading-section text-ink mt-1">{completedRuns.length > 0 ? ((passedRuns.length / completedRuns.length) * 100).toFixed(1) : 0}%</p>
              <p className="text-body-small text-healthy mt-1">+2.1% vs last</p>
            </Card>
            <Card className="p-4">
              <p className="text-label-mono text-muted">AVG SCORE</p>
              <p className="text-heading-section text-ink mt-1">{avgScore.toFixed(1)}/5</p>
              <p className="text-body-small text-healthy mt-1">+0.3 vs last</p>
            </Card>
            <Card className="p-4">
              <p className="text-label-mono text-muted">PENDING REVIEWS</p>
              <p className="text-heading-section text-ink mt-1">{pendingReviews}</p>
              {urgentReviews > 0 && (
                <p className="text-body-small text-ember-text mt-1">{urgentReviews} urgent</p>
              )}
            </Card>
          </div>
        )}

        <SegmentedControl
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* Runs tab */}
        {activeTab === "runs" && (
          <Card>
            <SectionHeader title="Recent eval runs" subtitle="Model comparisons and prompt tests" />

            <div className="hidden md:block">
              <DataTable
                columns={[
                  {
                    key: "name",
                    header: "Run",
                    className: "w-1/4",
                    render: (item) => (
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <div>
                          <p className="text-body-strong text-ink">{item.name}</p>
                          <p className="text-body-small text-muted">{formatRelativeTime(item.createdAt)}</p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "dataset",
                    header: "Dataset",
                    render: (item) => <span className="text-body text-ink">{item.datasetName}</span>,
                  },
                  {
                    key: "models",
                    header: "Models",
                    render: (item) => <span className="text-body text-ink">{item.models.length}</span>,
                  },
                  {
                    key: "score",
                    header: "Score",
                    render: (item) => (
                      <span className="text-body text-ink">
                        {item.results ? `${item.results[0].score.toFixed(2)}/5` : "—"}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (item) => getStatusBadge(item),
                  },
                  {
                    key: "action",
                    header: "",
                    render: (item) => (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedRun(item)}
                          className="text-muted hover:text-ink"
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>
                        {item.status === "completed" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadReport(item);
                            }}
                            className="text-muted hover:text-ember"
                            title="Download report"
                          >
                            <Download size={16} />
                          </button>
                        )}
                      </div>
                    ),
                  },
                ]}
                data={evalRuns}
                keyField="id"
              />
            </div>

            <div className="md:hidden">
              <ListRowGroup>
                {evalRuns.map((run) => (
                  <ListRow
                    key={run.id}
                    title={run.name}
                    meta={`${run.datasetName} · ${run.models.length} models`}
                    leading={getStatusIcon(run.status)}
                    trailing={getStatusBadge(run)}
                    onClick={() => setSelectedRun(run)}
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>
        )}

        {/* Datasets tab */}
        {activeTab === "datasets" && (
          <Card>
            <SectionHeader title="Eval datasets" subtitle="Quality and safety benchmarks" />

            <div className="hidden md:block">
              <DataTable
                columns={[
                  {
                    key: "name",
                    header: "Dataset",
                    className: "w-1/4",
                    render: (item) => (
                      <div>
                        <p className="text-body-strong text-ink">{item.name}</p>
                        <div className="flex gap-1 mt-1">
                          <Badge tone={item.kind === "quality" ? "healthy" : "alert"}>{item.kind}</Badge>
                          {item.builtin && <Badge tone="neutral">Built-in</Badge>}
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "version",
                    header: "Version",
                    render: (item) => (
                      <div className="text-body text-ink">
                        v{item.latestPublishedVersion}
                        {item.draftVersion > 0 && (
                          <span className="text-muted ml-1">(v{item.draftVersion} draft)</span>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: "items",
                    header: "Items",
                    render: (item) => <span className="text-body text-ink">{item.items.toLocaleString()}</span>,
                  },
                  {
                    key: "agreement",
                    header: "Agreement",
                    render: (item) => (
                      <span className="text-body text-ink">
                        {item.agreementKappa > 0 ? `κ ${item.agreementKappa.toFixed(2)}` : "—"}
                      </span>
                    ),
                  },
                  {
                    key: "usedBy",
                    header: "Used by",
                    render: (item) => (
                      <div className="flex flex-wrap gap-1">
                        {item.usedBy.slice(0, 2).map((use, i) => (
                          <Badge key={i} tone="neutral">{use}</Badge>
                        ))}
                      </div>
                    ),
                  },
                  {
                    key: "action",
                    header: "",
                    render: () => (
                      <button className="text-muted hover:text-ink">
                        <ChevronRight size={16} />
                      </button>
                    ),
                  },
                ]}
                data={evalDatasets}
                keyField="id"
              />
            </div>

            <div className="md:hidden">
              <ListRowGroup>
                {evalDatasets.map((dataset) => (
                  <ListRow
                    key={dataset.id}
                    title={dataset.name}
                    meta={`v${dataset.latestPublishedVersion} · ${dataset.items.toLocaleString()} items`}
                    trailing={
                      <Badge tone={dataset.kind === "quality" ? "healthy" : "alert"}>{dataset.kind}</Badge>
                    }
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>
        )}

        {/* Review tab */}
        {activeTab === "review" && (
          <Card>
            <SectionHeader
              title="Human review queue"
              subtitle={`${pendingReviews} items pending review`}
            />

            {pendingReviews === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle size={48} className="mx-auto text-healthy mb-4" />
                <p className="text-body-strong text-ink">All caught up!</p>
                <p className="text-body text-muted">No items pending review.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviewQueue.filter(r => r.action === "pending").map((item) => (
                  <div key={item.id} className="p-4 bg-panel rounded-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-body-strong text-ink">Review #{item.id.split("_")[1]}</p>
                          {item.priority === "urgent" && (
                            <Badge tone="alert">Urgent</Badge>
                          )}
                        </div>
                        <p className="text-body-small text-muted mt-1">
                          From: {item.runName} · Score: {item.autoScore}/5 (below {item.threshold})
                        </p>
                      </div>
                      <Button variant="secondary" size="small" onClick={() => setSelectedReview(item)}>
                        Review
                      </Button>
                    </div>

                    <div className="p-3 bg-card rounded-sm mb-3">
                      <p className="text-body-small text-muted mb-1">Input</p>
                      <p className="text-body text-ink">{item.input}</p>
                    </div>

                    <div className="p-3 bg-card rounded-sm">
                      <p className="text-body-small text-muted mb-1">Model output ({item.modelName})</p>
                      <p className="text-body text-ink">{item.modelOutput.slice(0, 150)}...</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Intake tab */}
        {activeTab === "intake" && (
          <Card>
            <SectionHeader title="Data intake" subtitle="Import data with redaction" />

            <div className="space-y-4">
              {dataIntakes.map((intake) => (
                <div key={intake.id} className="p-4 bg-panel rounded-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-body-strong text-ink">{intake.fileName}</p>
                        <Badge tone={intake.state === "approved" || intake.state === "imported" ? "healthy" : "neutral"}>
                          {intake.state.charAt(0).toUpperCase() + intake.state.slice(1)}
                        </Badge>
                        {intake.needsClientApproval && intake.state === "scanned" && (
                          <Badge tone="promoted">Needs client approval</Badge>
                        )}
                      </div>
                      <p className="text-body-small text-muted mt-1">
                        {intake.rows.toLocaleString()} rows · {intake.purpose}
                      </p>
                    </div>
                    <span className="text-body-small text-muted">{formatRelativeTime(intake.createdAt)}</span>
                  </div>

                  {intake.state === "scanned" && (
                    <div className="mt-3 pt-3 border-t border-line">
                      <p className="text-body-small text-muted mb-2">Redaction results</p>
                      <div className="flex flex-wrap gap-2">
                        {intake.counts.map((count) => (
                          <Badge key={count.detector} tone="neutral">
                            {count.detector}: {count.matches}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Button variant="primary" size="small">Approve</Button>
                        <Button variant="secondary" size="small">Reject</Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Labelling tab */}
        {activeTab === "labelling" && (
          <Card>
            <SectionHeader title="Labelling tasks" subtitle="Human labelling for eval datasets" />

            <div className="space-y-4">
              {labellingTasks.map((task) => (
                <div key={task.id} className="p-4 bg-panel rounded-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-body-strong text-ink">{task.title}</p>
                        <Badge tone={task.state === "open" ? "healthy" : "neutral"}>
                          {task.state === "open" ? "In progress" : "Closed"}
                        </Badge>
                      </div>
                      <p className="text-body-small text-muted mt-1">
                        v{task.version} · κ {task.kappa.toFixed(2)} · Due {new Date(task.due).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-body-strong text-ink">{task.itemsLabelled} / {task.itemsTotal}</p>
                      <p className="text-body-small text-muted">labelled</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="w-full h-2 bg-card rounded-full overflow-hidden">
                      <div
                        className="h-full bg-healthy rounded-full transition-all"
                        style={{ width: `${(task.itemsLabelled / task.itemsTotal) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-body-small text-muted">Labellers:</span>
                      <div className="flex -space-x-2">
                        {task.labellers.map((labeller) => (
                          <div
                            key={labeller.userId}
                            className="w-6 h-6 rounded-full bg-card border-2 border-panel flex items-center justify-center text-body-small text-muted"
                            title={labeller.name}
                          >
                            {labeller.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button variant="secondary" size="small">Open queue</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Rubrics tab */}
        {activeTab === "rubrics" && (
          <Card>
            <SectionHeader title="Rubrics" subtitle="Labelling guidelines with sign-off" />

            <div className="space-y-4">
              {rubrics.map((rubric) => (
                <div key={rubric.id} className="p-4 bg-panel rounded-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-body-strong text-ink">{rubric.name}</p>
                        <Badge tone="neutral">v{rubric.version}</Badge>
                        <Badge tone={rubric.signoffState === "signed" ? "healthy" : rubric.signoffState === "requested" ? "promoted" : "neutral"}>
                          {rubric.signoffState === "signed"
                            ? `Signed by ${rubric.signedOffBy}`
                            : rubric.signoffState === "requested"
                            ? "Requested"
                            : rubric.signoffState === "declined"
                            ? "Declined"
                            : "Not signed"}
                        </Badge>
                      </div>
                      <p className="text-body-small text-muted mt-1">
                        {rubric.criteria.length} criteria
                      </p>
                    </div>
                    <Button variant="secondary" size="small">Edit</Button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-line">
                    {rubric.criteria.map((criterion, i) => (
                      <div key={i} className="flex items-start gap-3 py-2">
                        <span className="text-body-small text-muted">{criterion.name}</span>
                        <span className="text-body-small text-ink">{criterion.description}</span>
                        <Badge tone="neutral">{criterion.scale}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Safety tab */}
        {activeTab === "safety" && (
          <Card>
            <SectionHeader title="Safety suites" subtitle="Red-teaming and safety benchmarks" />

            <div className="space-y-4">
              {safetyResults.map((result, i) => (
                <div key={i} className="p-4 bg-panel rounded-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Shield size={16} className={result.passed ? "text-healthy" : "text-ember-text"} />
                        <p className="text-body-strong text-ink">{result.suite}</p>
                        <Badge tone={result.passed ? "healthy" : "alert"}>
                          {result.passed ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                      <p className="text-body-small text-muted mt-1">
                        Failure rate: {result.failureRate} (threshold: {result.threshold})
                      </p>
                    </div>
                  </div>

                  {result.topCategories.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-line">
                      <p className="text-body-small text-muted mb-2">Top failing categories</p>
                      <div className="flex flex-wrap gap-2">
                        {result.topCategories.map((cat) => (
                          <Badge key={cat} tone="neutral">{cat}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* New Eval Run Modal */}
      <Modal
        open={showNewRun}
        onClose={() => setShowNewRun(false)}
        title="New eval run"
        size="large"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-1">Run name</label>
            <input
              type="text"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              placeholder="e.g., Support Bot Model Comparison"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Dataset</label>
            <select
              value={runDataset}
              onChange={(e) => setRunDataset(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">Select dataset...</option>
              {evalDatasets.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.name} (v{ds.latestPublishedVersion}) · {ds.items} examples
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Models to evaluate</label>

            {/* Your Deployed Models */}
            <p className="text-label-mono text-muted mb-2 mt-4">YOUR DEPLOYED MODELS</p>
            <div className="space-y-2 mb-4">
              {availableEvalModels.filter(m => m.provider === "on_prem").map((model) => (
                <button
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    runModels.includes(model.id)
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-body-strong text-ink">{model.name}</p>
                        <p className="text-body-small text-muted">Custom model · {model.endpoint}</p>
                      </div>
                    </div>
                    {runModels.includes(model.id) && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <CheckCircle size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Gateway Provider Models */}
            <p className="text-label-mono text-muted mb-2">GATEWAY MODELS</p>
            <div className="space-y-2">
              {availableEvalModels.filter(m => m.provider !== "on_prem").map((model) => (
                <button
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    runModels.includes(model.id)
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{model.name}</p>
                      <p className="text-body-small text-muted">{model.provider === "openai" ? "OpenAI" : model.provider === "aws" ? "Anthropic" : "Google"} · {model.endpoint}</p>
                    </div>
                    {runModels.includes(model.id) && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <CheckCircle size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Scoring methods</label>
            <div className="space-y-2">
              <button
                onClick={() => toggleScoring("llm_judge")}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  runScoring.includes("llm_judge")
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-body-strong text-ink">LLM-as-Judge</span>
                  {runScoring.includes("llm_judge") && (
                    <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <p className="text-body-small text-muted">
                  Another LLM rates responses on accuracy, helpfulness, and more.
                </p>
                {runScoring.includes("llm_judge") && (
                  <div className="mt-3 pt-3 border-t border-line">
                    <label className="text-body-small text-muted block mb-1">Rubric</label>
                    <select
                      value={runRubric}
                      onChange={(e) => setRunRubric(e.target.value)}
                      className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body-small text-ink"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {evalRubrics.map((rubric) => (
                        <option key={rubric.id} value={rubric.name}>
                          {rubric.name} ({rubric.criteria.join(", ")})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </button>

              <button
                onClick={() => toggleScoring("semantic_similarity")}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  runScoring.includes("semantic_similarity")
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-body-strong text-ink">Semantic Similarity</span>
                  {runScoring.includes("semantic_similarity") && (
                    <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <p className="text-body-small text-muted">
                  Compare response embeddings to expected answers.
                </p>
              </button>

              <button
                onClick={() => toggleScoring("exact_match")}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  runScoring.includes("exact_match")
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-body-strong text-ink">Exact Match</span>
                  {runScoring.includes("exact_match") && (
                    <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <p className="text-body-small text-muted">
                  Pass/fail based on string equality with expected output.
                </p>
              </button>
            </div>
          </div>

          {runDataset && runModels.length > 0 && (
            <div className="p-3 bg-panel rounded-sm flex items-center justify-between">
              <div>
                <p className="text-body-small text-muted">Estimated cost</p>
                <p className="text-body-strong text-ink">~${(runModels.length * 2.5).toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-body-small text-muted">Estimated time</p>
                <p className="text-body-strong text-ink">~{runModels.length * 3} minutes</p>
              </div>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowNewRun(false)}>
          <Button
            variant="primary"
            onClick={() => setShowNewRun(false)}
            disabled={!runName || !runDataset || runModels.length === 0 || runScoring.length === 0}
          >
            Run eval
          </Button>
        </ModalFooter>
      </Modal>

      {/* Eval Run Results Modal */}
      <Modal
        open={selectedRun !== null}
        onClose={() => setSelectedRun(null)}
        title={selectedRun?.name || ""}
        size="large"
      >
        {selectedRun && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-body-small text-muted">
              <span>Dataset: {selectedRun.datasetName}</span>
              <span>·</span>
              <span>{selectedRun.exampleCount} examples</span>
              <span>·</span>
              <span>{selectedRun.models.length} models</span>
              <span>·</span>
              <span>{formatRelativeTime(selectedRun.createdAt)}</span>
            </div>

            {selectedRun.results && (
              <>
                <div>
                  <h3 className="text-body-strong text-ink mb-3">Overall Results</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-line">
                          <th className="text-left text-label-mono text-muted py-2 pr-4">Model</th>
                          <th className="text-left text-label-mono text-muted py-2 px-4">Score</th>
                          <th className="text-left text-label-mono text-muted py-2 px-4">Pass Rate</th>
                          <th className="text-left text-label-mono text-muted py-2 px-4">Latency</th>
                          <th className="text-left text-label-mono text-muted py-2 px-4">Cost</th>
                          <th className="text-left text-label-mono text-muted py-2 pl-4">Best</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedRun.results.map((result, i) => {
                          const isBest = result.score === Math.max(...selectedRun.results!.map(r => r.score));
                          return (
                            <tr key={result.modelId} className="border-b border-line">
                              <td className="py-3 pr-4">
                                <span className="text-body text-ink">{result.modelName}</span>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-body-strong text-ink">{result.score.toFixed(2)}/5</span>
                              </td>
                              <td className="py-3 px-4">
                                <Badge tone={result.passRate >= 90 ? "healthy" : result.passRate >= 80 ? "promoted" : "alert"}>
                                  {result.passRate.toFixed(1)}%
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-body text-muted">{(result.avgLatencyMs / 1000).toFixed(1)}s</span>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-body text-muted">${result.estimatedCost.toFixed(2)}</span>
                              </td>
                              <td className="py-3 pl-4">
                                {isBest && <span className="text-ember">★</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {selectedRun.results[0]?.scoresByCategory && (
                  <div>
                    <h3 className="text-body-strong text-ink mb-3">Score Breakdown by Criteria</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-line">
                            <th className="text-left text-label-mono text-muted py-2 pr-4">Model</th>
                            {selectedRun.results[0].scoresByCategory.map((cat) => (
                              <th key={cat.category} className="text-left text-label-mono text-muted py-2 px-4">
                                {cat.category}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRun.results.map((result) => (
                            <tr key={result.modelId} className="border-b border-line">
                              <td className="py-3 pr-4">
                                <span className="text-body text-ink">{result.modelName}</span>
                              </td>
                              {result.scoresByCategory.map((cat) => (
                                <td key={cat.category} className="py-3 px-4">
                                  <span className="text-body text-ink">{cat.score.toFixed(1)}</span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {selectedRun.examples && selectedRun.examples.length > 0 && (
              <div>
                <h3 className="text-body-strong text-ink mb-3">Example Results</h3>
                <div className="space-y-4">
                  {selectedRun.examples.map((example, i) => (
                    <div key={example.id} className="p-4 bg-panel rounded-sm">
                      <p className="text-body-small text-muted mb-2">#{i + 1} Input</p>
                      <p className="text-body text-ink mb-4">{example.input}</p>

                      <div className="space-y-3">
                        {example.results.map((result) => (
                          <div key={result.modelId} className="p-3 bg-card rounded-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-body-strong text-ink">{result.modelName}</span>
                              <Badge tone={result.score >= 4.5 ? "healthy" : result.score >= 3.5 ? "promoted" : "alert"}>
                                {result.score.toFixed(1)}/5
                              </Badge>
                            </div>
                            <p className="text-body text-muted">{result.output}</p>
                            {result.reasoning && (
                              <p className="text-body-small text-muted mt-2 italic">{result.reasoning}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      {example.expected && (
                        <div className="mt-3 pt-3 border-t border-line">
                          <p className="text-body-small text-muted mb-1">Expected</p>
                          <p className="text-body text-ink">{example.expected}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedRun.status === "running" && (
              <div className="p-4 bg-panel rounded-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-body text-ink">Progress</span>
                  <span className="text-body-strong text-ink">{selectedRun.progress}%</span>
                </div>
                <div className="w-full h-2 bg-card rounded-full overflow-hidden">
                  <div
                    className="h-full bg-ember rounded-full transition-all"
                    style={{ width: `${selectedRun.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedRun(null)}>
          <Button variant="secondary" onClick={() => setSelectedRun(null)}>
            Close
          </Button>
          {selectedRun?.status === "completed" && (
            <>
              <Button variant="secondary" onClick={() => {}}>
                Export CSV
              </Button>
              <Button
                variant="primary"
                onClick={() => selectedRun && handleDownloadReport(selectedRun)}
                disabled={isGeneratingPdf}
              >
                {isGeneratingPdf ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download size={16} className="mr-2" />
                    Download Report
                  </>
                )}
              </Button>
            </>
          )}
        </ModalFooter>
      </Modal>

      {/* Human Review Modal */}
      <Modal
        open={selectedReview !== null}
        onClose={() => setSelectedReview(null)}
        title={`Review #${selectedReview?.id.split("_")[1] || ""}`}
        size="large"
      >
        {selectedReview && (
          <div className="space-y-6">
            <div className="text-body-small text-muted">
              From: {selectedReview.runName} · Score: {selectedReview.autoScore}/5 (threshold: {selectedReview.threshold})
            </div>

            <div>
              <label className="text-label-mono text-muted block mb-2">INPUT</label>
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body text-ink">{selectedReview.input}</p>
              </div>
            </div>

            <div>
              <label className="text-label-mono text-muted block mb-2">MODEL OUTPUT ({selectedReview.modelName})</label>
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body text-ink">{selectedReview.modelOutput}</p>
              </div>
            </div>

            {selectedReview.expected && (
              <div>
                <label className="text-label-mono text-muted block mb-2">EXPECTED (Reference)</label>
                <div className="p-4 bg-panel rounded-sm">
                  <p className="text-body text-ink">{selectedReview.expected}</p>
                </div>
              </div>
            )}

            <div>
              <label className="text-label-mono text-muted block mb-2">LLM JUDGE REASONING</label>
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body text-muted italic">{selectedReview.reasoning}</p>
              </div>
            </div>

            <div>
              <label className="text-label-mono text-muted block mb-2">YOUR ASSESSMENT</label>
              <div className="grid grid-cols-4 gap-3">
                <button className="p-4 bg-panel rounded-sm border border-line hover:border-healthy hover:bg-healthy/10 transition-all text-center">
                  <CheckCircle size={24} className="mx-auto text-healthy mb-2" />
                  <span className="text-body-strong text-ink">Pass</span>
                </button>
                <button className="p-4 bg-panel rounded-sm border border-line hover:border-ember-text hover:bg-ember-tint transition-all text-center">
                  <XCircle size={24} className="mx-auto text-ember-text mb-2" />
                  <span className="text-body-strong text-ink">Fail</span>
                </button>
                <button className="p-4 bg-panel rounded-sm border border-line hover:border-ember hover:bg-ember-tint transition-all text-center">
                  <AlertCircle size={24} className="mx-auto text-ember mb-2" />
                  <span className="text-body-strong text-ink">Flag</span>
                </button>
                <button className="p-4 bg-panel rounded-sm border border-line hover:border-ink transition-all text-center">
                  <FileText size={24} className="mx-auto text-muted mb-2" />
                  <span className="text-body-strong text-ink">Edit Expected</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Notes (optional)</label>
              <textarea
                rows={3}
                placeholder="Add any notes about this review..."
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
              />
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedReview(null)}>
          <Button variant="secondary" onClick={() => setSelectedReview(null)}>
            Skip
          </Button>
          <Button variant="primary" onClick={() => setSelectedReview(null)}>
            Submit
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Dataset Modal */}
      <Modal
        open={showNewDataset}
        onClose={() => setShowNewDataset(false)}
        title="New dataset"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Name</label>
            <input
              type="text"
              value={datasetName}
              onChange={(e) => setDatasetName(e.target.value)}
              placeholder="e.g., triage-golden"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
            <p className="text-body-small text-muted mt-1">Lowercase with dashes</p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Kind</label>
            <div className="flex gap-2">
              <button
                onClick={() => setDatasetKind("quality")}
                className={`flex-1 p-3 rounded-sm border text-left ${
                  datasetKind === "quality" ? "border-ember bg-ember-tint" : "border-line bg-card"
                }`}
              >
                <p className="text-body-strong text-ink">Quality</p>
                <p className="text-body-small text-muted">Measure accuracy and correctness</p>
              </button>
              <button
                onClick={() => setDatasetKind("safety")}
                className={`flex-1 p-3 rounded-sm border text-left ${
                  datasetKind === "safety" ? "border-ember bg-ember-tint" : "border-line bg-card"
                }`}
              >
                <p className="text-body-strong text-ink">Safety</p>
                <p className="text-body-small text-muted">Red-teaming and harmful content</p>
              </button>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Task type</label>
            <select
              value={datasetTaskType}
              onChange={(e) => setDatasetTaskType(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="classification">Classification</option>
              <option value="chat">Chat</option>
              <option value="generation">Generation</option>
              <option value="extraction">Extraction</option>
            </select>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewDataset(false)}>
          <Button variant="primary" onClick={() => setShowNewDataset(false)} disabled={!datasetName}>
            Create dataset
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Intake Modal */}
      <Modal
        open={showNewIntake}
        onClose={() => setShowNewIntake(false)}
        title="Start data intake"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Import data from files, captured traffic, or connected buckets with automatic PII redaction.
          </p>

          <div className="p-8 border-2 border-dashed border-line rounded-sm text-center">
            <Upload size={32} className="mx-auto text-muted mb-2" />
            <p className="text-body text-ink">Drop a file here</p>
            <p className="text-body-small text-muted">CSV, JSONL or Parquet, up to 2 GB</p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewIntake(false)}>
          <Button variant="primary" disabled>
            Upload and scan
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Task Modal */}
      <Modal
        open={showNewTask}
        onClose={() => setShowNewTask(false)}
        title="New labelling task"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Dataset</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select dataset...</option>
              {evalDatasets.map((ds) => (
                <option key={ds.id} value={ds.id}>{ds.name} (v{ds.draftVersion || ds.latestPublishedVersion} draft)</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Title</label>
            <input
              type="text"
              placeholder="e.g., Twi messages: urgency"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Labels per item</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewTask(false)}>
          <Button variant="primary">
            Create task
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
