"use client";

import { useState, useEffect } from "react";
import { Plus, Database, Upload, Users, Shield, FileText, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, SegmentedControl, EmptyState
} from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { evalDatasets, dataIntakes, labellingTasks, rubrics, safetyResults } from "@/lib/mock";

type TabValue = "datasets" | "intake" | "labelling" | "rubrics" | "safety";

export default function EvalsPage() {
  const isEmpty = useShowEmpty();
  const [activeTab, setActiveTab] = useState<TabValue>("datasets");
  const [showNewDataset, setShowNewDataset] = useState(false);
  const [showNewIntake, setShowNewIntake] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);

  // Client-side date for relative time
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  // Form state for new dataset
  const [datasetName, setDatasetName] = useState("");
  const [datasetKind, setDatasetKind] = useState<"quality" | "safety">("quality");
  const [datasetTaskType, setDatasetTaskType] = useState("classification");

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
    { value: "datasets", label: "Datasets" },
    { value: "intake", label: "Intake" },
    { value: "labelling", label: "Labelling" },
    { value: "rubrics", label: "Rubrics" },
    { value: "safety", label: "Safety suites" },
  ];

  const getActionForTab = () => {
    switch (activeTab) {
      case "datasets":
        return { label: "New dataset", icon: Plus, onClick: () => setShowNewDataset(true) };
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

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Evals"
        action={{ label: "New dataset", icon: Plus, onClick: () => setShowNewDataset(true) }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Database}
            title="No eval datasets yet"
            description="Build 'what good looks like' with datasets, rubrics, and labelling tasks."
            action={{
              label: "New dataset",
              icon: Plus,
              onClick: () => setShowNewDataset(true),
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
        <SegmentedControl
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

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
