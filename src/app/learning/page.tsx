"use client";

import { useState } from "react";
import {
  GraduationCap,
  MessageSquare,
  Search,
  Database,
  Users,
  Cpu,
  FlaskConical,
  Rocket,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Play,
  Pause,
  Plus,
  ArrowRight,
  TrendingUp,
  Tag,
  ExternalLink,
  GitCompare,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Modal, ModalFooter, StatGrid } from "@/components/ui";
import {
  learningStats,
  learningPipelineStatus,
  learningJobs,
  failurePatterns,
  improvementMetrics,
  modelComparisons,
  type LearningPipelineStage,
  type LearningJob,
  type FailurePattern,
  type ImprovementMetric,
  type ModelComparison,
  type Tone,
} from "@/lib/mock";
import Link from "next/link";

const pipelineIcons: Record<LearningPipelineStage, React.ComponentType<{ size?: number; className?: string }>> = {
  feedback_collection: MessageSquare,
  pattern_analysis: Search,
  dataset_curation: Database,
  labelling: Users,
  fine_tuning: Cpu,
  evaluation: FlaskConical,
  deployment: Rocket,
};

const pipelineStatusColors = {
  complete: "bg-healthy text-white",
  in_progress: "bg-ember text-white",
  pending: "bg-panel text-muted border border-line",
  blocked: "bg-ember-tint text-ember-text border border-ember",
};

const jobTypeLabels: Record<string, string> = {
  data_collection: "Data Collection",
  pattern_analysis: "Pattern Analysis",
  labelling: "Labelling",
  dataset_build: "Dataset Build",
  fine_tuning: "Fine-tuning",
  evaluation: "Evaluation",
};

const jobStatusConfig: Record<string, { tone: Tone; label: string }> = {
  queued: { tone: "neutral", label: "Queued" },
  running: { tone: "promoted", label: "Running" },
  completed: { tone: "healthy", label: "Completed" },
  failed: { tone: "alert", label: "Failed" },
};

const severityConfig: Record<string, { tone: Tone; label: string }> = {
  high: { tone: "alert", label: "High" },
  medium: { tone: "promoted", label: "Medium" },
  low: { tone: "neutral", label: "Low" },
};

const actionLabels: Record<string, string> = {
  add_training_data: "Add training data",
  update_prompt: "Update prompt",
  add_guardrail: "Add guardrail",
};

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "jobs", label: "Jobs" },
  { value: "patterns", label: "Patterns" },
  { value: "improvements", label: "Improvements" },
  { value: "comparisons", label: "Comparisons" },
];

function LearningPipeline({ status, onStageClick }: {
  status: typeof learningPipelineStatus;
  onStageClick?: (stage: LearningPipelineStage) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
      {status.map((stage, index) => {
        const Icon = pipelineIcons[stage.stage];
        const isLast = index === status.length - 1;

        return (
          <div key={stage.stage} className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => onStageClick?.(stage.stage)}
              className={`flex flex-col items-center gap-1 p-3 rounded-sm transition-colors hover:bg-panel/50 ${
                stage.status === "in_progress" ? "ring-2 ring-ember ring-offset-2 ring-offset-card" : ""
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${pipelineStatusColors[stage.status]}`}>
                {stage.status === "in_progress" ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : stage.status === "complete" ? (
                  <CheckCircle size={20} />
                ) : (
                  <Icon size={20} />
                )}
              </div>
              <span className="text-body-small text-ink">{stage.label}</span>
              {stage.count !== undefined && (
                <span className="text-number-small text-muted">{stage.count}</span>
              )}
            </button>
            {!isLast && (
              <ChevronRight size={16} className="text-muted flex-shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function JobCard({ job, onViewDetails }: { job: LearningJob; onViewDetails: (job: LearningJob) => void }) {
  const statusCfg = jobStatusConfig[job.status];

  return (
    <Card className="hover:bg-panel/50 transition-colors">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge tone={statusCfg.tone}>{statusCfg.label}</Badge>
              <span className="text-body-small text-muted">{jobTypeLabels[job.type]}</span>
            </div>
            <h3 className="text-body-strong text-ink">{job.name}</h3>
            <p className="text-body-small text-muted">{job.endpoint}</p>
          </div>
          {job.status === "running" && (
            <div className="text-right">
              <p className="text-number-small text-ember">{job.progress}%</p>
              {job.estimatedCompletion && (
                <p className="text-body-small text-muted">{job.estimatedCompletion} left</p>
              )}
            </div>
          )}
        </div>

        {job.status === "running" && (
          <div className="h-2 bg-panel rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-ember rounded-full transition-all"
              style={{ width: `${job.progress}%` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-body-small text-muted flex items-center gap-1">
            <Clock size={12} />
            Started {new Date(job.startedAt).toLocaleString()}
          </span>
          <Button variant="secondary" size="small" onClick={() => onViewDetails(job)}>
            Details
          </Button>
        </div>
      </div>
    </Card>
  );
}

function PatternCard({ pattern, onAction }: { pattern: FailurePattern; onAction: (pattern: FailurePattern) => void }) {
  const severityCfg = severityConfig[pattern.severity];

  return (
    <Card className={pattern.severity === "high" ? "border-ember" : ""}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <Badge tone={severityCfg.tone}>{severityCfg.label}</Badge>
            <span className="text-body-small text-muted">{pattern.endpoint}</span>
            {pattern.status === "addressed" && <Badge tone="healthy">Addressed</Badge>}
            {pattern.status === "acknowledged" && <Badge tone="neutral">Acknowledged</Badge>}
          </div>
          <span className="text-body-small text-muted">{pattern.createdAt}</span>
        </div>

        <h3 className="text-body-strong text-ink mb-1">{pattern.pattern}</h3>
        <p className="text-body-small text-muted mb-3">{pattern.description}</p>

        <div className="flex flex-wrap gap-1 mb-3">
          {pattern.tags.map((tag) => (
            <span key={tag} className="px-2 py-0.5 bg-panel rounded text-body-small text-muted flex items-center gap-1">
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-body-small text-muted">
            <span>Frequency: {pattern.frequency}</span>
            <span>Feedback: {pattern.feedbackCount}</span>
          </div>
          {pattern.status !== "addressed" && (
            <Button variant="primary" size="small" onClick={() => onAction(pattern)}>
              {actionLabels[pattern.suggestedAction]}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function ImprovementRow({ metric }: { metric: ImprovementMetric }) {
  const improvementPositive = metric.improvement > 0;

  return (
    <div className="flex items-center gap-4 p-4 bg-panel rounded-sm">
      <div className="flex-1 min-w-0">
        <p className="text-body-strong text-ink">{metric.endpoint}</p>
        <p className="text-body-small text-muted">
          {metric.beforeVersion} → {metric.afterVersion} · {metric.metric}
        </p>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-center">
          <p className="text-number-small text-muted">{metric.beforeValue}%</p>
          <p className="text-body-small text-muted">Before</p>
        </div>
        <ArrowRight size={16} className="text-muted" />
        <div className="text-center">
          <p className="text-number-small text-healthy">{metric.afterValue}%</p>
          <p className="text-body-small text-muted">After</p>
        </div>
        <div className={`px-3 py-1 rounded ${improvementPositive ? "bg-healthy/10" : "bg-ember/10"}`}>
          <p className={`text-number ${improvementPositive ? "text-healthy" : "text-ember"}`}>
            {improvementPositive ? "+" : ""}{metric.improvement}%
          </p>
        </div>
      </div>
    </div>
  );
}

function ComparisonCard({ comparison, onViewDetails }: { comparison: ModelComparison; onViewDetails: (c: ModelComparison) => void }) {
  const isComplete = comparison.status === "completed";
  const winner = comparison.results?.winner;

  return (
    <Card>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge tone={isComplete ? "healthy" : "neutral"}>
                {isComplete ? "Completed" : comparison.status === "running" ? "Running" : "Pending"}
              </Badge>
              <span className="text-body-small text-muted">{comparison.endpoint}</span>
            </div>
            <h3 className="text-body-strong text-ink">
              {comparison.modelA.name} vs {comparison.modelB.name}
            </h3>
          </div>
          <GitCompare size={20} className="text-muted" />
        </div>

        {isComplete && comparison.results && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className={`p-3 rounded-sm ${winner === "A" ? "bg-healthy/10 border border-healthy/20" : "bg-panel"}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-body-small text-muted">Model A</span>
                {winner === "A" && <Badge tone="healthy">Winner</Badge>}
              </div>
              <p className="text-number-medium text-ink">{comparison.results.modelAScore}%</p>
              <p className="text-body-small text-muted">{comparison.results.modelALatency}ms latency</p>
            </div>
            <div className={`p-3 rounded-sm ${winner === "B" ? "bg-healthy/10 border border-healthy/20" : "bg-panel"}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-body-small text-muted">Model B</span>
                {winner === "B" && <Badge tone="healthy">Winner</Badge>}
              </div>
              <p className="text-number-medium text-ink">{comparison.results.modelBScore}%</p>
              <p className="text-body-small text-muted">{comparison.results.modelBLatency}ms latency</p>
            </div>
          </div>
        )}

        {comparison.status === "running" && (
          <div className="flex items-center gap-2 mb-4 p-3 bg-panel rounded-sm">
            <Loader2 size={16} className="animate-spin text-ember" />
            <span className="text-body-small text-muted">Evaluating samples...</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-body-small text-muted">
            Dataset: {comparison.evalDataset}
          </span>
          <Button variant="secondary" size="small" onClick={() => onViewDetails(comparison)}>
            {isComplete ? "View samples" : "View details"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function LearningPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedJob, setSelectedJob] = useState<LearningJob | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<FailurePattern | null>(null);
  const [selectedComparison, setSelectedComparison] = useState<ModelComparison | null>(null);

  const activeJobs = learningJobs.filter((j) => j.status === "running" || j.status === "queued");
  const completedJobs = learningJobs.filter((j) => j.status === "completed");
  const newPatterns = failurePatterns.filter((p) => p.status === "new");
  const highSeverityPatterns = failurePatterns.filter((p) => p.severity === "high");

  return (
    <AppShell section="OPTIMIZE" title="Learning">
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <GraduationCap size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-heading-section text-ink">Continuous Learning</h1>
                <p className="text-body text-muted">
                  Track the feedback → training → improvement cycle
                </p>
              </div>
            </div>

            {/* Stats */}
            <StatGrid stats={learningStats} />
          </div>
        </Card>

        {/* Pipeline Visualization */}
        <Card>
          <SectionHeader
            title="Learning Pipeline"
            subtitle="Current status of your improvement cycle"
          />
          <div className="p-4">
            <LearningPipeline status={learningPipelineStatus} />
          </div>
        </Card>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 rounded-sm text-body whitespace-nowrap transition-colors ${
                activeTab === tab.value
                  ? "bg-ember text-white"
                  : "bg-panel text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Jobs */}
            <Card>
              <SectionHeader
                title="Active Jobs"
                subtitle={`${activeJobs.length} running`}
                trailing={
                  <Link href="/learning?tab=jobs">
                    <Button variant="secondary" size="small">View all</Button>
                  </Link>
                }
              />
              <div className="p-4 space-y-3">
                {activeJobs.slice(0, 3).map((job) => (
                  <JobCard key={job.id} job={job} onViewDetails={setSelectedJob} />
                ))}
                {activeJobs.length === 0 && (
                  <div className="text-center py-6">
                    <CheckCircle size={24} className="mx-auto text-healthy mb-2" />
                    <p className="text-body-small text-muted">No active jobs</p>
                  </div>
                )}
              </div>
            </Card>

            {/* High Priority Patterns */}
            <Card>
              <SectionHeader
                title="Patterns to Address"
                subtitle={`${highSeverityPatterns.length} high severity`}
                trailing={
                  <Link href="/learning?tab=patterns">
                    <Button variant="secondary" size="small">View all</Button>
                  </Link>
                }
              />
              <div className="p-4 space-y-3">
                {newPatterns.filter((p) => p.severity === "high").slice(0, 2).map((pattern) => (
                  <PatternCard key={pattern.id} pattern={pattern} onAction={setSelectedPattern} />
                ))}
                {highSeverityPatterns.filter((p) => p.status === "new").length === 0 && (
                  <div className="text-center py-6">
                    <CheckCircle size={24} className="mx-auto text-healthy mb-2" />
                    <p className="text-body-small text-muted">No high-severity patterns</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Recent Improvements */}
            <Card className="lg:col-span-2">
              <SectionHeader
                title="Recent Improvements"
                subtitle="Model quality before and after training"
              />
              <div className="p-4 space-y-3">
                {improvementMetrics.map((metric) => (
                  <ImprovementRow key={metric.id} metric={metric} />
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-body-strong text-ink">Learning Jobs</h2>
              <Button variant="primary" icon={Plus}>New Job</Button>
            </div>

            {activeJobs.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-label-mono text-muted">ACTIVE</h3>
                {activeJobs.map((job) => (
                  <JobCard key={job.id} job={job} onViewDetails={setSelectedJob} />
                ))}
              </div>
            )}

            {completedJobs.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-label-mono text-muted">COMPLETED</h3>
                {completedJobs.map((job) => (
                  <JobCard key={job.id} job={job} onViewDetails={setSelectedJob} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "patterns" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-body-strong text-ink">Failure Patterns</h2>
              <Button variant="secondary" icon={Search}>Scan now</Button>
            </div>

            <div className="space-y-3">
              {failurePatterns.map((pattern) => (
                <PatternCard key={pattern.id} pattern={pattern} onAction={setSelectedPattern} />
              ))}
            </div>
          </div>
        )}

        {activeTab === "improvements" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-body-strong text-ink">Model Improvements</h2>
            </div>

            <Card>
              <SectionHeader
                title="Quality Improvements"
                subtitle="Measured improvements after training"
              />
              <div className="p-4 space-y-3">
                {improvementMetrics.map((metric) => (
                  <ImprovementRow key={metric.id} metric={metric} />
                ))}
              </div>
            </Card>

            <Card>
              <SectionHeader
                title="Improvement Over Time"
                subtitle="support-classifier quality trend"
              />
              <div className="p-4">
                <div className="h-32 flex items-end gap-1">
                  {[88, 89, 90, 91, 92, 94, 94, 95, 96, 97, 98, 98, 99].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full bg-healthy rounded-t-sm"
                        style={{ height: `${(val - 85) * 7}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-body-small text-muted">
                  <span>v2 (Oct)</span>
                  <span>v14 (Now)</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "comparisons" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-body-strong text-ink">Model Comparisons</h2>
              <Button variant="primary" icon={GitCompare}>New Comparison</Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {modelComparisons.map((comparison) => (
                <ComparisonCard
                  key={comparison.id}
                  comparison={comparison}
                  onViewDetails={setSelectedComparison}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Job Detail Modal */}
      <Modal
        open={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.name || "Job Details"}
      >
        {selectedJob && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Badge tone={jobStatusConfig[selectedJob.status].tone}>
                {jobStatusConfig[selectedJob.status].label}
              </Badge>
              <span className="text-body-small text-muted">{jobTypeLabels[selectedJob.type]}</span>
            </div>

            {selectedJob.status === "running" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-body-small text-muted">Progress</span>
                  <span className="text-number-small text-ember">{selectedJob.progress}%</span>
                </div>
                <div className="h-3 bg-panel rounded-full overflow-hidden">
                  <div
                    className="h-full bg-ember rounded-full transition-all"
                    style={{ width: `${selectedJob.progress}%` }}
                  />
                </div>
                {selectedJob.estimatedCompletion && (
                  <p className="text-body-small text-muted mt-2">
                    Estimated completion: {selectedJob.estimatedCompletion}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-label-mono text-muted">CONFIGURATION</p>
              <div className="p-3 bg-panel rounded-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Endpoint</span>
                  <span className="text-body text-ink">{selectedJob.endpoint}</span>
                </div>
                {selectedJob.config.sourceDataset && (
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Source Dataset</span>
                    <span className="text-body text-ink">{selectedJob.config.sourceDataset}</span>
                  </div>
                )}
                {selectedJob.config.baseModel && (
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Base Model</span>
                    <span className="text-body text-ink">{selectedJob.config.baseModel}</span>
                  </div>
                )}
                {selectedJob.config.epochs && (
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Epochs</span>
                    <span className="text-body text-ink">{selectedJob.config.epochs}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Created By</span>
                  <span className="text-body text-ink">{selectedJob.createdBy}</span>
                </div>
              </div>
            </div>

            {selectedJob.results && (
              <div className="space-y-2">
                <p className="text-label-mono text-muted">RESULTS</p>
                <div className="p-3 bg-healthy/5 border border-healthy/20 rounded-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-body-small text-muted">Items Processed</span>
                    <span className="text-body text-ink">{selectedJob.results.itemsProcessed}</span>
                  </div>
                  {selectedJob.results.patternsFound !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Patterns Found</span>
                      <span className="text-body text-ink">{selectedJob.results.patternsFound}</span>
                    </div>
                  )}
                  {selectedJob.results.itemsAdded !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Items Added</span>
                      <span className="text-body text-ink">{selectedJob.results.itemsAdded}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedJob(null)}>
          {selectedJob?.status === "running" && (
            <Button variant="secondary" icon={Pause}>Pause</Button>
          )}
          <Button variant="secondary" onClick={() => setSelectedJob(null)}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* Pattern Action Modal */}
      <Modal
        open={!!selectedPattern}
        onClose={() => setSelectedPattern(null)}
        title={selectedPattern ? actionLabels[selectedPattern.suggestedAction] : ""}
      >
        {selectedPattern && (
          <div className="space-y-6">
            <Card className="bg-panel">
              <div className="p-4">
                <h3 className="text-body-strong text-ink mb-1">{selectedPattern.pattern}</h3>
                <p className="text-body-small text-muted">{selectedPattern.description}</p>
              </div>
            </Card>

            {selectedPattern.suggestedAction === "add_training_data" && (
              <div className="space-y-4">
                <p className="text-body text-muted">
                  Add examples matching this pattern to your training dataset to improve model performance.
                </p>
                <div className="p-3 bg-panel rounded-sm">
                  <p className="text-label-mono text-muted mb-2">EXAMPLE INPUTS</p>
                  {selectedPattern.exampleInputs?.map((input, i) => (
                    <p key={i} className="text-body-small text-ink mb-1">"{input}"</p>
                  ))}
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-2">Target Dataset</label>
                  <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                    <option>doc-training-v3</option>
                    <option>doc-training-v4 (create new)</option>
                  </select>
                </div>
              </div>
            )}

            {selectedPattern.suggestedAction === "update_prompt" && (
              <div className="space-y-4">
                <p className="text-body text-muted">
                  Update the system prompt to better handle this pattern.
                </p>
                <Link href="/prompts">
                  <Button variant="secondary" icon={ExternalLink}>
                    Open Prompt Editor
                  </Button>
                </Link>
              </div>
            )}

            {selectedPattern.suggestedAction === "add_guardrail" && (
              <div className="space-y-4">
                <p className="text-body text-muted">
                  Add a guardrail to detect and handle this pattern at runtime.
                </p>
                <Link href="/guardrails">
                  <Button variant="secondary" icon={ExternalLink}>
                    Configure Guardrails
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedPattern(null)}>
          <Button variant="secondary" onClick={() => setSelectedPattern(null)}>Cancel</Button>
          <Button variant="primary" onClick={() => setSelectedPattern(null)}>
            {selectedPattern?.suggestedAction === "add_training_data" ? "Add to Dataset" : "Mark as Addressed"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Comparison Detail Modal */}
      <Modal
        open={!!selectedComparison}
        onClose={() => setSelectedComparison(null)}
        title={selectedComparison ? `${selectedComparison.modelA.name} vs ${selectedComparison.modelB.name}` : ""}
      >
        {selectedComparison?.results && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card className={selectedComparison.results.winner === "A" ? "border-healthy" : ""}>
                <div className="p-4 text-center">
                  {selectedComparison.results.winner === "A" && (
                    <div className="mb-2"><Badge tone="healthy">Winner</Badge></div>
                  )}
                  <p className="text-body-strong text-ink">{selectedComparison.modelA.name}</p>
                  <p className="text-number-large text-ink mt-2">{selectedComparison.results.modelAScore}%</p>
                  <p className="text-body-small text-muted">{selectedComparison.results.modelALatency}ms avg</p>
                </div>
              </Card>
              <Card className={selectedComparison.results.winner === "B" ? "border-healthy" : ""}>
                <div className="p-4 text-center">
                  {selectedComparison.results.winner === "B" && (
                    <div className="mb-2"><Badge tone="healthy">Winner</Badge></div>
                  )}
                  <p className="text-body-strong text-ink">{selectedComparison.modelB.name}</p>
                  <p className="text-number-large text-ink mt-2">{selectedComparison.results.modelBScore}%</p>
                  <p className="text-body-small text-muted">{selectedComparison.results.modelBLatency}ms avg</p>
                </div>
              </Card>
            </div>

            <div>
              <p className="text-label-mono text-muted mb-3">SAMPLE COMPARISONS</p>
              <div className="space-y-4">
                {selectedComparison.results.sampleComparisons.map((sample, i) => (
                  <Card key={i} className="bg-panel">
                    <div className="p-4 space-y-3">
                      <div>
                        <p className="text-label-mono text-muted mb-1">INPUT</p>
                        <p className="text-body text-ink">{sample.input}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className={sample.scoreA > sample.scoreB ? "p-2 bg-healthy/10 rounded-sm" : ""}>
                          <p className="text-label-mono text-muted mb-1">MODEL A ({sample.scoreA}%)</p>
                          <p className="text-body-small text-ink">{sample.outputA}</p>
                        </div>
                        <div className={sample.scoreB > sample.scoreA ? "p-2 bg-healthy/10 rounded-sm" : ""}>
                          <p className="text-label-mono text-muted mb-1">MODEL B ({sample.scoreB}%)</p>
                          <p className="text-body-small text-ink">{sample.outputB}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedComparison(null)}>
          <Button variant="secondary" onClick={() => setSelectedComparison(null)}>Close</Button>
          {selectedComparison?.results?.winner && (
            <Button variant="primary">Deploy {selectedComparison.results.winner === "A" ? selectedComparison.modelA.name : selectedComparison.modelB.name}</Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
