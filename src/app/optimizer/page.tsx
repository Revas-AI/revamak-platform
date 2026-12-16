"use client";

import { useState } from "react";
import {
  Sparkles,
  Play,
  Check,
  X,
  FlaskConical,
  History,
  TrendingDown,
  AlertTriangle,
  ChevronRight,
  Loader2,
  FileCode,
  Undo2,
  Eye,
  Zap,
  ArrowRight,
  Copy,
  BarChart3,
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
  StatGrid,
  Modal,
  ModalFooter,
  Toggle,
} from "@/components/ui";
import {
  optimizerStats,
  promptAnalyses,
  optimizationExperiments,
  optimizationHistory,
  optimizationTechniques,
  prompts,
  type PromptAnalysis,
  type OptimizationSuggestion,
  type OptimizationExperiment,
  type OptimizationHistory as OptimizationHistoryType,
} from "@/lib/mock";

type TabValue = "analyze" | "suggestions" | "experiments" | "history";

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function formatCurrency(num: number): string {
  if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
  return `$${num.toFixed(0)}`;
}

function getTechniqueLabel(technique: string): string {
  const labels: Record<string, string> = {
    instruction_compression: "Instruction Compression",
    example_pruning: "Example Pruning",
    variable_extraction: "Variable Extraction",
    redundancy_removal: "Redundancy Removal",
    cot_optimization: "CoT Optimization",
    few_shot_reduction: "Few-Shot Reduction",
    context_trimming: "Context Trimming",
    template_reuse: "Template Reuse",
  };
  return labels[technique] || technique;
}

function getRiskBadge(risk: "low" | "medium" | "high") {
  const tones = {
    low: "healthy" as const,
    medium: "promoted" as const,
    high: "alert" as const,
  };
  const labels = { low: "Low Risk", medium: "Medium Risk", high: "High Risk" };
  return <Badge tone={tones[risk]}>{labels[risk]}</Badge>;
}

// Token breakdown visualization
function TokenBreakdownBar({ breakdown }: { breakdown: PromptAnalysis["tokenBreakdown"] }) {
  const total = breakdown.total || 1;
  const segments = [
    { key: "systemPrompt", label: "System", value: breakdown.systemPrompt, color: "bg-healthy" },
    { key: "instructions", label: "Instructions", value: breakdown.instructions, color: "bg-ember" },
    { key: "examples", label: "Examples", value: breakdown.examples, color: "bg-blue-500" },
    { key: "contextData", label: "Context", value: breakdown.contextData, color: "bg-purple-500" },
  ].filter((s) => s.value > 0);

  return (
    <div className="space-y-2">
      <div className="flex h-6 rounded-sm overflow-hidden">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className={`${seg.color} flex items-center justify-center`}
            style={{ width: `${(seg.value / total) * 100}%` }}
          >
            {seg.value / total > 0.15 && (
              <span className="text-white text-body-small font-medium">
                {Math.round((seg.value / total) * 100)}%
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-body-small">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${seg.color}`} />
            <span className="text-muted">{seg.label}:</span>
            <span className="text-ink font-medium">{seg.value}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-muted">Total:</span>
          <span className="text-ink font-medium">{total} tokens</span>
        </div>
      </div>
    </div>
  );
}

// Side-by-side comparison component
function TokenComparison({
  original,
  optimized,
  tokensBefore,
  tokensAfter,
}: {
  original: string;
  optimized: string;
  tokensBefore: number;
  tokensAfter: number;
}) {
  const savings = tokensBefore - tokensAfter;
  const savingsPercent = Math.round((savings / tokensBefore) * 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-label-mono text-muted">ORIGINAL</span>
            <span className="text-body-small text-muted">{tokensBefore} tokens</span>
          </div>
          <pre className="p-3 bg-panel border border-line rounded-sm text-body-small text-ink whitespace-pre-wrap font-mono overflow-auto max-h-48">
            {original}
          </pre>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-label-mono text-healthy">OPTIMIZED</span>
            <span className="text-body-small text-healthy font-medium">{tokensAfter} tokens</span>
          </div>
          <pre className="p-3 bg-healthy/5 border border-healthy/20 rounded-sm text-body-small text-ink whitespace-pre-wrap font-mono overflow-auto max-h-48">
            {optimized}
          </pre>
        </div>
      </div>
      <div className="flex items-center justify-center gap-4 p-3 bg-healthy/5 border border-healthy/20 rounded-sm">
        <TrendingDown size={20} className="text-healthy" />
        <span className="text-body-strong text-healthy">
          {savings} tokens saved ({savingsPercent}% reduction)
        </span>
      </div>
    </div>
  );
}

export default function OptimizerPage() {
  const [activeTab, setActiveTab] = useState<TabValue>("analyze");
  const [showAnalyzeModal, setShowAnalyzeModal] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<PromptAnalysis | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState<OptimizationSuggestion | null>(null);
  const [selectedExperiment, setSelectedExperiment] = useState<OptimizationExperiment | null>(null);
  const [selectedHistory, setSelectedHistory] = useState<OptimizationHistoryType | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzePromptId, setAnalyzePromptId] = useState("");
  const [showNewExperiment, setShowNewExperiment] = useState(false);

  // Count pending suggestions
  const pendingSuggestions = promptAnalyses.reduce(
    (sum, a) => sum + a.suggestions.filter((s) => s.status === "ready").length,
    0
  );
  const runningExperiments = optimizationExperiments.filter((e) => e.status === "running").length;

  const tabs = [
    { value: "analyze" as TabValue, label: "Analyze" },
    { value: "suggestions" as TabValue, label: `Suggestions (${pendingSuggestions})` },
    { value: "experiments" as TabValue, label: `Experiments (${runningExperiments})` },
    { value: "history" as TabValue, label: "History" },
  ];

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
    setShowAnalyzeModal(false);
    // In real app, would create a new analysis and navigate to it
    setSelectedAnalysis(promptAnalyses[0]);
  };

  return (
    <AppShell section="OPTIMIZE" title="Token Optimizer">
      <div className="space-y-6">
        {/* Stats row */}
        <StatGrid stats={optimizerStats} />

        {/* Tab navigation */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <Button
              key={tab.value}
              variant={activeTab === tab.value ? "primary" : "secondary"}
              onClick={() => setActiveTab(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {/* ANALYZE TAB */}
        {activeTab === "analyze" && (
          <>
            {/* Quick action card */}
            <Card>
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-ember-tint flex items-center justify-center">
                      <Sparkles size={24} className="text-ember" />
                    </div>
                    <div>
                      <h3 className="text-heading-section text-ink">Analyze a prompt</h3>
                      <p className="text-body text-muted">
                        Select a prompt from your registry to find optimization opportunities
                      </p>
                    </div>
                  </div>
                  <Button variant="primary" icon={Sparkles} onClick={() => setShowAnalyzeModal(true)}>
                    Analyze prompt
                  </Button>
                </div>
              </div>
            </Card>

            {/* Recent analyses */}
            <Card>
              <SectionHeader
                title="Recent analyses"
                subtitle="Click to view optimization suggestions"
              />
              <div className="hidden md:block">
                <DataTable
                  columns={[
                    {
                      key: "promptName",
                      header: "Prompt",
                      className: "w-1/4",
                      render: (item) => (
                        <div>
                          <p className="text-body-strong text-ink">{item.promptName}</p>
                          <p className="text-body-small text-muted">{item.promptVersion}</p>
                        </div>
                      ),
                    },
                    {
                      key: "tokens",
                      header: "Current Tokens",
                      render: (item) => (
                        <span className="text-number text-ink">{item.tokenBreakdown.total}</span>
                      ),
                    },
                    {
                      key: "suggestions",
                      header: "Suggestions",
                      render: (item) => (
                        <span className="text-number text-ink">{item.suggestions.length}</span>
                      ),
                    },
                    {
                      key: "savings",
                      header: "Potential Savings",
                      render: (item) => (
                        <span className="text-number text-healthy font-medium">
                          {formatCurrency(item.totalPotentialCostSavings)}/mo
                        </span>
                      ),
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => (
                        <Badge
                          tone={
                            item.status === "complete"
                              ? "healthy"
                              : item.status === "analyzing"
                              ? "promoted"
                              : "alert"
                          }
                        >
                          {item.status === "complete"
                            ? "Complete"
                            : item.status === "analyzing"
                            ? "Analyzing"
                            : "Failed"}
                        </Badge>
                      ),
                    },
                  ]}
                  data={promptAnalyses}
                  keyField="id"
                  onRowClick={(item) => setSelectedAnalysis(item)}
                />
              </div>
              <div className="md:hidden">
                <ListRowGroup>
                  {promptAnalyses.map((analysis) => (
                    <ListRow
                      key={analysis.id}
                      title={analysis.promptName}
                      meta={`${analysis.suggestions.length} suggestions · ${formatCurrency(analysis.totalPotentialCostSavings)}/mo`}
                      trailing={
                        <Badge tone={analysis.status === "complete" ? "healthy" : "promoted"}>
                          {analysis.status === "complete" ? "Complete" : "Analyzing"}
                        </Badge>
                      }
                      onClick={() => setSelectedAnalysis(analysis)}
                    />
                  ))}
                </ListRowGroup>
              </div>
            </Card>

            {/* Optimization techniques reference */}
            <Card>
              <SectionHeader
                title="Optimization techniques"
                subtitle="Methods used to reduce token usage"
              />
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {optimizationTechniques.map((tech) => (
                  <div key={tech.id} className="p-3 bg-panel rounded-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-body-strong text-ink">{tech.name}</span>
                      {getRiskBadge(tech.riskLevel)}
                    </div>
                    <p className="text-body-small text-muted mb-2">{tech.description}</p>
                    <p className="text-body-small">
                      <span className="text-muted">Avg savings:</span>{" "}
                      <span className="text-healthy font-medium">{tech.avgSavings}</span>
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}

        {/* SUGGESTIONS TAB */}
        {activeTab === "suggestions" && (
          <>
            {promptAnalyses.map((analysis) =>
              analysis.suggestions
                .filter((s) => s.status === "ready")
                .map((suggestion) => (
                  <Card key={suggestion.id}>
                    <div className="p-4">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge tone="promoted">{getTechniqueLabel(suggestion.technique)}</Badge>
                            {getRiskBadge(suggestion.qualityRiskLevel)}
                          </div>
                          <h3 className="text-body-strong text-ink mb-1">{suggestion.title}</h3>
                          <p className="text-body-small text-muted mb-3">{suggestion.description}</p>
                          <div className="flex items-center gap-4 text-body-small">
                            <span className="text-muted">
                              Prompt:{" "}
                              <span className="text-ink font-medium">{analysis.promptName}</span>
                            </span>
                            <span className="text-muted">
                              Savings:{" "}
                              <span className="text-healthy font-medium">
                                {suggestion.tokenSavings} tokens ({suggestion.savingsPercent}%)
                              </span>
                            </span>
                            <span className="text-muted">
                              Est.:{" "}
                              <span className="text-healthy font-medium">
                                {formatCurrency(suggestion.estimatedCostSavings)}/mo
                              </span>
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            icon={Eye}
                            onClick={() => setSelectedSuggestion(suggestion)}
                          >
                            Preview
                          </Button>
                          <Button
                            variant="secondary"
                            icon={FlaskConical}
                            onClick={() => {
                              setSelectedSuggestion(suggestion);
                              setShowNewExperiment(true);
                            }}
                          >
                            Test
                          </Button>
                          <Button variant="primary" icon={Check}>
                            Apply
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
            )}

            {pendingSuggestions === 0 && (
              <Card>
                <div className="p-12 text-center">
                  <Sparkles size={48} className="mx-auto mb-4 text-muted" />
                  <h3 className="text-heading-section text-ink mb-2">No pending suggestions</h3>
                  <p className="text-body text-muted mb-4">
                    Analyze a prompt to get optimization recommendations
                  </p>
                  <Button variant="primary" icon={Sparkles} onClick={() => setShowAnalyzeModal(true)}>
                    Analyze prompt
                  </Button>
                </div>
              </Card>
            )}
          </>
        )}

        {/* EXPERIMENTS TAB */}
        {activeTab === "experiments" && (
          <>
            <Card>
              <SectionHeader
                title="Optimization experiments"
                subtitle="A/B tests comparing original vs optimized prompts"
                trailing={
                  <Button variant="primary" icon={FlaskConical} onClick={() => setShowNewExperiment(true)}>
                    New experiment
                  </Button>
                }
              />
              <div className="hidden md:block">
                <DataTable
                  columns={[
                    {
                      key: "name",
                      header: "Experiment",
                      className: "w-1/3",
                      render: (item) => (
                        <div>
                          <p className="text-body-strong text-ink">{item.name}</p>
                          <p className="text-body-small text-muted">{item.promptName}</p>
                        </div>
                      ),
                    },
                    {
                      key: "progress",
                      header: "Progress",
                      render: (item) => (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-panel rounded-full overflow-hidden max-w-24">
                            <div
                              className="h-full bg-healthy rounded-full"
                              style={{
                                width: `${(item.currentSampleSize / item.targetSampleSize) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-body-small text-muted">
                            {formatNumber(item.currentSampleSize)}/{formatNumber(item.targetSampleSize)}
                          </span>
                        </div>
                      ),
                    },
                    {
                      key: "metrics",
                      header: "Quality Delta",
                      render: (item) => {
                        const original = item.variants.find((v) => v.type === "original");
                        const optimized = item.variants.find((v) => v.type === "optimized");
                        if (!original || !optimized) return "—";
                        const delta = optimized.metrics.qualityScore - original.metrics.qualityScore;
                        return (
                          <span
                            className={`text-number ${
                              delta >= 0 ? "text-healthy" : "text-ember"
                            }`}
                          >
                            {delta >= 0 ? "+" : ""}
                            {delta.toFixed(1)}%
                          </span>
                        );
                      },
                    },
                    {
                      key: "costSavings",
                      header: "Cost Savings",
                      render: (item) => {
                        const original = item.variants.find((v) => v.type === "original");
                        const optimized = item.variants.find((v) => v.type === "optimized");
                        if (!original || !optimized) return "—";
                        const savings =
                          ((original.metrics.avgCost - optimized.metrics.avgCost) /
                            original.metrics.avgCost) *
                          100;
                        return (
                          <span className="text-number text-healthy font-medium">
                            {savings.toFixed(0)}%
                          </span>
                        );
                      },
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => (
                        <Badge
                          tone={
                            item.status === "completed"
                              ? "healthy"
                              : item.status === "running"
                              ? "promoted"
                              : item.status === "paused"
                              ? "alert"
                              : "neutral"
                          }
                        >
                          {item.status === "completed"
                            ? item.winningVariant
                              ? "Winner found"
                              : "Completed"
                            : item.status === "running"
                            ? "Running"
                            : item.status === "paused"
                            ? "Paused"
                            : "Draft"}
                        </Badge>
                      ),
                    },
                  ]}
                  data={optimizationExperiments}
                  keyField="id"
                  onRowClick={(item) => setSelectedExperiment(item)}
                />
              </div>
              <div className="md:hidden">
                <ListRowGroup>
                  {optimizationExperiments.map((exp) => (
                    <ListRow
                      key={exp.id}
                      title={exp.name}
                      meta={`${formatNumber(exp.currentSampleSize)}/${formatNumber(exp.targetSampleSize)} samples`}
                      trailing={
                        <Badge
                          tone={
                            exp.status === "completed"
                              ? "healthy"
                              : exp.status === "running"
                              ? "promoted"
                              : "neutral"
                          }
                        >
                          {exp.status}
                        </Badge>
                      }
                      onClick={() => setSelectedExperiment(exp)}
                    />
                  ))}
                </ListRowGroup>
              </div>
            </Card>
          </>
        )}

        {/* HISTORY TAB */}
        {activeTab === "history" && (
          <Card>
            <SectionHeader
              title="Optimization history"
              subtitle="Past optimizations applied to prompts"
            />
            <div className="hidden md:block">
              <DataTable
                columns={[
                  {
                    key: "prompt",
                    header: "Prompt",
                    className: "w-1/4",
                    render: (item) => (
                      <span className="text-body-strong text-ink">{item.promptName}</span>
                    ),
                  },
                  {
                    key: "type",
                    header: "Optimization",
                    render: (item) => (
                      <Badge tone="neutral">{getTechniqueLabel(item.optimizationType)}</Badge>
                    ),
                  },
                  {
                    key: "tokens",
                    header: "Tokens Saved",
                    render: (item) => (
                      <span className="text-number text-healthy font-medium">
                        {item.tokensSaved} ({Math.round((item.tokensSaved / item.tokensBefore) * 100)}%)
                      </span>
                    ),
                  },
                  {
                    key: "quality",
                    header: "Quality",
                    render: (item) => {
                      if (!item.qualityBefore || !item.qualityAfter) return "—";
                      const delta = item.qualityAfter - item.qualityBefore;
                      return (
                        <span
                          className={`text-number ${delta >= 0 ? "text-healthy" : "text-ember"}`}
                        >
                          {item.qualityAfter.toFixed(1)}% ({delta >= 0 ? "+" : ""}
                          {delta.toFixed(1)}%)
                        </span>
                      );
                    },
                  },
                  {
                    key: "savings",
                    header: "Monthly Savings",
                    render: (item) => (
                      <span className="text-number text-healthy font-medium">
                        {formatCurrency(item.costSavingsMonthly)}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (item) => (
                      <Badge tone={item.status === "active" ? "healthy" : "alert"}>
                        {item.status === "active" ? "Active" : "Reverted"}
                      </Badge>
                    ),
                  },
                ]}
                data={optimizationHistory}
                keyField="id"
                onRowClick={(item) => setSelectedHistory(item)}
              />
            </div>
            <div className="md:hidden">
              <ListRowGroup>
                {optimizationHistory.map((h) => (
                  <ListRow
                    key={h.id}
                    title={h.promptName}
                    meta={`${getTechniqueLabel(h.optimizationType)} · ${h.tokensSaved} tokens saved`}
                    trailing={
                      <Badge tone={h.status === "active" ? "healthy" : "alert"}>
                        {h.status}
                      </Badge>
                    }
                    onClick={() => setSelectedHistory(h)}
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>
        )}
      </div>

      {/* Analyze Prompt Modal */}
      <Modal
        open={showAnalyzeModal}
        onClose={() => setShowAnalyzeModal(false)}
        title="Analyze prompt"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Select a prompt from your registry to analyze for optimization opportunities.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-2">Select prompt</label>
            <select
              value={analyzePromptId}
              onChange={(e) => setAnalyzePromptId(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">Choose a prompt...</option>
              {prompts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.versions.find((v) => v.status === "production")?.version || "draft"})
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 bg-panel rounded-sm">
            <p className="text-body-small text-muted mb-2">Analysis will check for:</p>
            <ul className="space-y-1 text-body-small text-ink">
              <li className="flex items-center gap-2">
                <Check size={14} className="text-healthy" />
                Instruction compression opportunities
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-healthy" />
                Redundant or repeated content
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-healthy" />
                Few-shot example optimization
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-healthy" />
                Variable extraction potential
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-healthy" />
                Context trimming options
              </li>
            </ul>
          </div>

          {isAnalyzing && (
            <div className="py-8 text-center">
              <Loader2 size={32} className="mx-auto mb-3 text-ember animate-spin" />
              <p className="text-body text-muted">Analyzing prompt for optimizations...</p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowAnalyzeModal(false)}>
          <Button
            variant="primary"
            icon={Sparkles}
            onClick={handleAnalyze}
            disabled={!analyzePromptId || isAnalyzing}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Analysis Details Modal */}
      <Modal
        open={!!selectedAnalysis}
        onClose={() => setSelectedAnalysis(null)}
        title={`Analysis: ${selectedAnalysis?.promptName}`}
        size="large"
      >
        {selectedAnalysis && (
          <div className="space-y-6">
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">CURRENT TOKENS</p>
                <p className="text-number-large text-ink">{selectedAnalysis.tokenBreakdown.total}</p>
              </div>
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">POTENTIAL SAVINGS</p>
                <p className="text-number-large text-healthy">
                  {selectedAnalysis.totalPotentialSavings}
                </p>
              </div>
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">MONTHLY COST NOW</p>
                <p className="text-number-large text-ink">
                  {formatCurrency(selectedAnalysis.currentMonthlyCost)}
                </p>
              </div>
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">AFTER OPTIMIZATION</p>
                <p className="text-number-large text-healthy">
                  {formatCurrency(selectedAnalysis.optimizedMonthlyCost)}
                </p>
              </div>
            </div>

            {/* Token breakdown */}
            <div>
              <p className="text-label-mono text-muted mb-3">TOKEN BREAKDOWN</p>
              <TokenBreakdownBar breakdown={selectedAnalysis.tokenBreakdown} />
            </div>

            {/* Suggestions list */}
            <div>
              <p className="text-label-mono text-muted mb-3">
                OPTIMIZATION SUGGESTIONS ({selectedAnalysis.suggestions.length})
              </p>
              <div className="space-y-3">
                {selectedAnalysis.suggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className="p-4 bg-panel rounded-sm cursor-pointer hover:bg-panel/80 transition-colors"
                    onClick={() => {
                      setSelectedAnalysis(null);
                      setSelectedSuggestion(suggestion);
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge tone="promoted">
                            {getTechniqueLabel(suggestion.technique)}
                          </Badge>
                          {getRiskBadge(suggestion.qualityRiskLevel)}
                        </div>
                        <h4 className="text-body-strong text-ink">{suggestion.title}</h4>
                        <p className="text-body-small text-muted">{suggestion.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-number-medium text-healthy font-medium">
                          −{suggestion.tokenSavings}
                        </p>
                        <p className="text-body-small text-muted">{suggestion.savingsPercent}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedAnalysis(null)}>
          <Button variant="primary" icon={Check}>
            Apply all suggestions
          </Button>
        </ModalFooter>
      </Modal>

      {/* Suggestion Detail Modal */}
      <Modal
        open={!!selectedSuggestion && !showNewExperiment}
        onClose={() => setSelectedSuggestion(null)}
        title={selectedSuggestion?.title || "Optimization"}
        size="large"
      >
        {selectedSuggestion && (
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex items-center gap-3">
              <Badge tone="promoted">{getTechniqueLabel(selectedSuggestion.technique)}</Badge>
              {getRiskBadge(selectedSuggestion.qualityRiskLevel)}
            </div>

            <p className="text-body text-muted">{selectedSuggestion.description}</p>

            {/* Quality risk note */}
            {selectedSuggestion.qualityRiskLevel !== "low" && (
              <div className="p-4 bg-ember-tint border border-ember/20 rounded-sm flex items-start gap-3">
                <AlertTriangle size={20} className="text-ember flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-body-strong text-ember-text">Quality consideration</p>
                  <p className="text-body-small text-ink">
                    {selectedSuggestion.qualityRiskDescription}
                  </p>
                </div>
              </div>
            )}

            {/* Side-by-side comparison */}
            <TokenComparison
              original={selectedSuggestion.originalSnippet}
              optimized={selectedSuggestion.optimizedSnippet}
              tokensBefore={selectedSuggestion.tokensBefore}
              tokensAfter={selectedSuggestion.tokensAfter}
            />

            {/* Estimated impact */}
            <div className="p-4 bg-healthy/5 border border-healthy/20 rounded-sm">
              <p className="text-label-mono text-muted mb-2">ESTIMATED IMPACT</p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-body-small text-muted">Tokens saved</p>
                  <p className="text-number-medium text-healthy">
                    {selectedSuggestion.tokenSavings} ({selectedSuggestion.savingsPercent}%)
                  </p>
                </div>
                <div>
                  <p className="text-body-small text-muted">Monthly savings</p>
                  <p className="text-number-medium text-healthy">
                    {formatCurrency(selectedSuggestion.estimatedCostSavings)}
                  </p>
                </div>
                <div>
                  <p className="text-body-small text-muted">Quality risk</p>
                  <p className="text-body-strong text-ink capitalize">
                    {selectedSuggestion.qualityRiskLevel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedSuggestion(null)}>
          <Button variant="secondary" icon={X}>
            Reject
          </Button>
          <Button
            variant="secondary"
            icon={FlaskConical}
            onClick={() => setShowNewExperiment(true)}
          >
            Test first
          </Button>
          <Button variant="primary" icon={Check}>
            Apply
          </Button>
        </ModalFooter>
      </Modal>

      {/* Experiment Detail Modal */}
      <Modal
        open={!!selectedExperiment}
        onClose={() => setSelectedExperiment(null)}
        title={selectedExperiment?.name || "Experiment"}
        size="large"
      >
        {selectedExperiment && (
          <div className="space-y-6">
            {/* Status and progress */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge
                  tone={
                    selectedExperiment.status === "completed"
                      ? "healthy"
                      : selectedExperiment.status === "running"
                      ? "promoted"
                      : "neutral"
                  }
                >
                  {selectedExperiment.status}
                </Badge>
                {selectedExperiment.startedAt && (
                  <span className="text-body-small text-muted">
                    Started {selectedExperiment.startedAt}
                  </span>
                )}
              </div>
              <span className="text-body-small text-muted">
                {formatNumber(selectedExperiment.currentSampleSize)} /{" "}
                {formatNumber(selectedExperiment.targetSampleSize)} samples
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-3 bg-panel rounded-full overflow-hidden">
              <div
                className="h-full bg-healthy rounded-full transition-all"
                style={{
                  width: `${
                    (selectedExperiment.currentSampleSize / selectedExperiment.targetSampleSize) *
                    100
                  }%`,
                }}
              />
            </div>

            {/* Variants comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedExperiment.variants.map((variant) => (
                <div
                  key={variant.id}
                  className={`p-4 rounded-sm border ${
                    selectedExperiment.winningVariant === variant.id
                      ? "bg-healthy/5 border-healthy"
                      : "bg-panel border-line"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-body-strong text-ink">{variant.name}</span>
                      {selectedExperiment.winningVariant === variant.id && (
                        <Badge tone="healthy">Winner</Badge>
                      )}
                    </div>
                    <span className="text-body-small text-muted">
                      {variant.trafficPercent}% traffic
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-body-small">
                      <span className="text-muted">Tokens</span>
                      <span className="text-ink font-medium">{variant.tokenCount}</span>
                    </div>
                    <div className="flex justify-between text-body-small">
                      <span className="text-muted">Avg cost</span>
                      <span className="text-ink font-medium">
                        ${variant.metrics.avgCost.toFixed(4)}
                      </span>
                    </div>
                    <div className="flex justify-between text-body-small">
                      <span className="text-muted">Quality</span>
                      <span className="text-ink font-medium">
                        {variant.metrics.qualityScore.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-body-small">
                      <span className="text-muted">Latency</span>
                      <span className="text-ink font-medium">{variant.metrics.avgLatency}ms</span>
                    </div>
                    <div className="flex justify-between text-body-small">
                      <span className="text-muted">Feedback</span>
                      <span className="text-ink font-medium">
                        <span className="text-healthy">+{variant.metrics.thumbsUp}</span>
                        {" / "}
                        <span className="text-ember">-{variant.metrics.thumbsDown}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Winner announcement */}
            {selectedExperiment.winningVariant && selectedExperiment.confidenceLevel && (
              <div className="p-4 bg-healthy/5 border border-healthy/20 rounded-sm">
                <div className="flex items-center gap-3">
                  <Check size={24} className="text-healthy" />
                  <div>
                    <p className="text-body-strong text-healthy">
                      Optimized variant wins with {selectedExperiment.confidenceLevel.toFixed(1)}%
                      confidence
                    </p>
                    <p className="text-body-small text-muted">
                      Realized savings:{" "}
                      <span className="text-healthy font-medium">
                        {formatCurrency(selectedExperiment.costSavingsRealized || 0)}/month
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedExperiment(null)}>
          {selectedExperiment?.status === "running" && (
            <Button variant="secondary" icon={X}>
              Stop experiment
            </Button>
          )}
          {selectedExperiment?.winningVariant && (
            <Button variant="primary" icon={Check}>
              Deploy winner
            </Button>
          )}
          {!selectedExperiment?.winningVariant && selectedExperiment?.status !== "running" && (
            <Button variant="primary" icon={Play}>
              Resume
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* History Detail Modal */}
      <Modal
        open={!!selectedHistory}
        onClose={() => setSelectedHistory(null)}
        title={`Optimization: ${selectedHistory?.promptName}`}
      >
        {selectedHistory && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Badge tone="neutral">{getTechniqueLabel(selectedHistory.optimizationType)}</Badge>
              <Badge tone={selectedHistory.status === "active" ? "healthy" : "alert"}>
                {selectedHistory.status === "active" ? "Active" : "Reverted"}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">TOKENS BEFORE</p>
                <p className="text-number-large text-ink">{selectedHistory.tokensBefore}</p>
              </div>
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-label-mono text-muted">TOKENS AFTER</p>
                <p className="text-number-large text-healthy">{selectedHistory.tokensAfter}</p>
              </div>
            </div>

            <div className="p-4 bg-healthy/5 border border-healthy/20 rounded-sm">
              <div className="flex items-center gap-3">
                <TrendingDown size={24} className="text-healthy" />
                <div>
                  <p className="text-body-strong text-healthy">
                    {selectedHistory.tokensSaved} tokens saved (
                    {Math.round((selectedHistory.tokensSaved / selectedHistory.tokensBefore) * 100)}%
                    )
                  </p>
                  <p className="text-body-small text-muted">
                    Monthly savings: {formatCurrency(selectedHistory.costSavingsMonthly)}
                  </p>
                </div>
              </div>
            </div>

            {selectedHistory.qualityBefore && selectedHistory.qualityAfter && (
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-panel rounded-sm">
                  <p className="text-label-mono text-muted">QUALITY BEFORE</p>
                  <p className="text-number-large text-ink">
                    {selectedHistory.qualityBefore.toFixed(1)}%
                  </p>
                </div>
                <div className="p-3 bg-panel rounded-sm">
                  <p className="text-label-mono text-muted">QUALITY AFTER</p>
                  <p
                    className={`text-number-large ${
                      selectedHistory.qualityAfter >= selectedHistory.qualityBefore
                        ? "text-healthy"
                        : "text-ember"
                    }`}
                  >
                    {selectedHistory.qualityAfter.toFixed(1)}%
                  </p>
                </div>
              </div>
            )}

            {selectedHistory.status === "reverted" && selectedHistory.revertReason && (
              <div className="p-4 bg-ember-tint border border-ember/20 rounded-sm flex items-start gap-3">
                <Undo2 size={20} className="text-ember flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-body-strong text-ember-text">Revert reason</p>
                  <p className="text-body-small text-ink">{selectedHistory.revertReason}</p>
                </div>
              </div>
            )}

            <div className="text-body-small text-muted">
              <p>Applied by {selectedHistory.appliedBy}</p>
              <p>
                {new Date(selectedHistory.appliedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedHistory(null)}>
          {selectedHistory?.status === "active" && (
            <Button variant="secondary" icon={Undo2}>
              Revert
            </Button>
          )}
          <Button variant="primary" onClick={() => setSelectedHistory(null)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Experiment Modal */}
      <Modal
        open={showNewExperiment}
        onClose={() => {
          setShowNewExperiment(false);
          setSelectedSuggestion(null);
        }}
        title="Create optimization experiment"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Run an A/B test to compare the original prompt against the optimized version.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-2">Experiment name</label>
            <input
              type="text"
              defaultValue={selectedSuggestion?.title || ""}
              placeholder="e.g., Compressed classification prompt"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Traffic split</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="50">50/50</option>
                <option value="70">70/30 (favor original)</option>
                <option value="30">30/70 (favor optimized)</option>
                <option value="90">90/10 (safe rollout)</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Target sample size</label>
              <input
                type="number"
                defaultValue={10000}
                min={1000}
                step={1000}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Success criteria</label>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
                <Toggle checked={true} onChange={() => {}} />
                <span className="text-body text-ink">Quality score within 1% of original</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
                <Toggle checked={true} onChange={() => {}} />
                <span className="text-body text-ink">Latency not more than 10% higher</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
                <Toggle checked={false} onChange={() => {}} />
                <span className="text-body text-ink">User feedback ratio maintained</span>
              </div>
            </div>
          </div>
        </div>

        <ModalFooter
          onCancel={() => {
            setShowNewExperiment(false);
            setSelectedSuggestion(null);
          }}
        >
          <Button
            variant="primary"
            icon={Play}
            onClick={() => {
              setShowNewExperiment(false);
              setSelectedSuggestion(null);
            }}
          >
            Start experiment
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
