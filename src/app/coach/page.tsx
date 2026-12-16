"use client";

import { useState } from "react";
import {
  Sparkles,
  TrendingDown,
  CheckCircle,
  Zap,
  Shield,
  Clock,
  ChevronRight,
  Trophy,
  AlertTriangle,
  X,
  Bell,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Modal, ModalFooter } from "@/components/ui";
import {
  coachRecommendations,
  coachStats,
  coachInsights,
  type CoachRecommendation,
  type CoachCategory,
  type CoachPriority,
  type CoachStatus,
  type Tone,
} from "@/lib/mock";
import Link from "next/link";

const categoryConfig: Record<CoachCategory, { icon: React.ComponentType<{ size?: number; className?: string }>; color: string; bgColor: string; label: string }> = {
  cost: { icon: TrendingDown, color: "text-healthy", bgColor: "bg-healthy/10", label: "Cost" },
  quality: { icon: CheckCircle, color: "text-ember", bgColor: "bg-ember/10", label: "Quality" },
  latency: { icon: Zap, color: "text-blue-500", bgColor: "bg-blue-500/10", label: "Latency" },
  security: { icon: Shield, color: "text-purple-500", bgColor: "bg-purple-500/10", label: "Security" },
};

const priorityConfig: Record<CoachPriority, { tone: Tone; label: string }> = {
  critical: { tone: "alert", label: "Critical" },
  high: { tone: "promoted", label: "High" },
  medium: { tone: "neutral", label: "Medium" },
  low: { tone: "neutral", label: "Low" },
};

const statusTabs = [
  { value: "active", label: "Active" },
  { value: "applied", label: "Applied" },
  { value: "dismissed", label: "Dismissed" },
];

function RecommendationCard({
  recommendation,
  expanded = false,
  onViewDetails,
}: {
  recommendation: CoachRecommendation;
  expanded?: boolean;
  onViewDetails: (rec: CoachRecommendation) => void;
}) {
  const config = categoryConfig[recommendation.category];
  const priorityCfg = priorityConfig[recommendation.priority];
  const IconComponent = config.icon;

  const isApplied = recommendation.status === "applied";
  const isSnoozed = recommendation.status === "snoozed";

  return (
    <Card
      className={`cursor-pointer hover:bg-panel/50 transition-colors ${
        recommendation.priority === "critical" ? "border-ember" : ""
      }`}
      variant={recommendation.priority === "critical" ? "alert" : "default"}
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
            <IconComponent size={20} className={config.color} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone={priorityCfg.tone}>{priorityCfg.label}</Badge>
                <span className={`text-body-small ${config.color}`}>{config.label}</span>
                {isApplied && <Badge tone="healthy">Applied</Badge>}
                {isSnoozed && <Badge tone="neutral">Snoozed</Badge>}
              </div>
              <span className="text-body-small text-muted flex-shrink-0">
                {new Date(recommendation.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h3 className="text-body-strong text-ink mb-1">{recommendation.title}</h3>
            <p className="text-body-small text-muted line-clamp-2">{recommendation.summary}</p>

            {/* Impact display */}
            <div className="mt-3 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-body-small text-muted">{recommendation.estimatedImpact.metric}:</span>
                <span className="text-number-small text-muted">{recommendation.estimatedImpact.currentValue}</span>
                <ArrowRight size={12} className="text-muted" />
                <span className="text-number-small text-healthy">{recommendation.estimatedImpact.projectedValue}</span>
                <span className={`text-number-small ${
                  recommendation.estimatedImpact.improvement.startsWith("-") || recommendation.estimatedImpact.improvement.startsWith("+")
                    ? "text-healthy"
                    : "text-muted"
                }`}>
                  ({recommendation.estimatedImpact.improvement})
                </span>
              </div>
            </div>

            {/* Actual impact for applied recommendations */}
            {isApplied && recommendation.actualImpact && (
              <div className="mt-2 p-2 bg-healthy/5 rounded-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} className="text-healthy" />
                  <span className="text-body-small text-healthy">
                    Actual result: {recommendation.actualImpact.beforeValue} → {recommendation.actualImpact.afterValue} ({recommendation.actualImpact.improvement})
                  </span>
                </div>
              </div>
            )}

            {/* Affected resources */}
            {expanded && recommendation.affectedResources.length > 0 && (
              <div className="mt-3">
                <p className="text-label-mono text-muted mb-1">AFFECTED</p>
                <div className="flex flex-wrap gap-2">
                  {recommendation.affectedResources.map((res) => (
                    <span key={res.id} className="px-2 py-1 bg-panel rounded text-body-small text-ink">
                      {res.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-4 flex items-center gap-2">
              {!isApplied && (
                <Link href={recommendation.primaryAction.href || "#"}>
                  <Button variant="primary" size="small" icon={ExternalLink}>
                    {recommendation.primaryAction.label}
                  </Button>
                </Link>
              )}
              <Button variant="secondary" size="small" onClick={() => onViewDetails(recommendation)}>
                {isApplied ? "View details" : "Learn more"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function InsightCard({ insight }: { insight: typeof coachInsights[0] }) {
  const icons = {
    celebration: Trophy,
    trend: TrendingUp,
    tip: Lightbulb,
  };
  const colors = {
    celebration: "text-healthy bg-healthy/10",
    trend: "text-blue-500 bg-blue-500/10",
    tip: "text-ember-text bg-ember-text/10",
  };

  const Icon = icons[insight.type];
  const colorClass = colors[insight.type];

  return (
    <div className="flex items-start gap-3 p-3 bg-panel rounded-sm">
      <div className={`w-8 h-8 rounded-full ${colorClass} flex items-center justify-center flex-shrink-0`}>
        <Icon size={16} />
      </div>
      <div>
        <p className="text-body-strong text-ink">{insight.title}</p>
        <p className="text-body-small text-muted">{insight.message}</p>
      </div>
    </div>
  );
}

export default function CoachPage() {
  const [activeTab, setActiveTab] = useState<"active" | "applied" | "dismissed">("active");
  const [selectedCategories, setSelectedCategories] = useState<CoachCategory[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<CoachPriority[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<CoachRecommendation | null>(null);

  // Filter recommendations
  const filteredRecommendations = coachRecommendations.filter((rec) => {
    // Tab filter
    if (activeTab === "active" && (rec.status === "applied" || rec.status === "dismissed")) return false;
    if (activeTab === "applied" && rec.status !== "applied") return false;
    if (activeTab === "dismissed" && rec.status !== "dismissed") return false;

    // Category filter
    if (selectedCategories.length > 0 && !selectedCategories.includes(rec.category)) return false;

    // Priority filter
    if (selectedPriorities.length > 0 && !selectedPriorities.includes(rec.priority)) return false;

    return true;
  });

  // Separate critical from others
  const criticalRecs = filteredRecommendations.filter((r) => r.priority === "critical");
  const otherRecs = filteredRecommendations.filter((r) => r.priority !== "critical");

  // Count by category
  const activeRecs = coachRecommendations.filter((r) => r.status !== "applied" && r.status !== "dismissed");
  const categoryCounts = {
    cost: activeRecs.filter((r) => r.category === "cost").length,
    quality: activeRecs.filter((r) => r.category === "quality").length,
    latency: activeRecs.filter((r) => r.category === "latency").length,
    security: activeRecs.filter((r) => r.category === "security").length,
  };

  const toggleCategory = (cat: CoachCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const togglePriority = (pri: CoachPriority) => {
    setSelectedPriorities((prev) =>
      prev.includes(pri) ? prev.filter((p) => p !== pri) : [...prev, pri]
    );
  };

  return (
    <AppShell section="OPTIMIZE" title="AI Coach">
      <div className="space-y-6">
        {/* Coach Header */}
        <Card>
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-ember to-ember-text flex items-center justify-center">
                  <Sparkles size={32} className="text-white" />
                </div>
                <div>
                  <h1 className="text-heading-section text-ink mb-1">
                    Hey! I found {activeRecs.length} ways to improve your stack
                  </h1>
                  <p className="text-body text-muted">
                    {criticalRecs.length > 0
                      ? `${criticalRecs.length} critical issue${criticalRecs.length > 1 ? "s" : ""} need${criticalRecs.length === 1 ? "s" : ""} your attention`
                      : "Here are my recommendations based on your usage patterns"}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 md:ml-auto">
                <div className="text-center">
                  <p className="text-number-large text-healthy">{coachStats.totalSavings}</p>
                  <p className="text-body-small text-muted">Total saved</p>
                </div>
                <div className="text-center border-l border-line pl-6">
                  <p className="text-number-large text-ink">{coachStats.recommendationsApplied}</p>
                  <p className="text-body-small text-muted">Applied</p>
                </div>
                <div className="text-center border-l border-line pl-6">
                  <p className="text-number-large text-ember-text">{coachStats.streakDays}</p>
                  <p className="text-body-small text-muted">Day streak</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Filters */}
        <div className="space-y-4">
          {/* Tabs */}
          <div className="flex items-center gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value as typeof activeTab)}
                className={`px-4 py-2 rounded-sm text-body transition-colors ${
                  activeTab === tab.value
                    ? "bg-ember text-white"
                    : "bg-panel text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body-small text-muted">Category:</span>
            {(Object.keys(categoryConfig) as CoachCategory[]).map((cat) => {
              const config = categoryConfig[cat];
              const isSelected = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-body-small transition-colors ${
                    isSelected
                      ? `${config.bgColor} ${config.color}`
                      : "bg-panel text-muted hover:text-ink"
                  }`}
                >
                  <config.icon size={14} />
                  {config.label}
                  {categoryCounts[cat] > 0 && (
                    <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${isSelected ? "bg-white/20" : "bg-card"}`}>
                      {categoryCounts[cat]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Priority filters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body-small text-muted">Priority:</span>
            {(["critical", "high", "medium", "low"] as CoachPriority[]).map((pri) => {
              const isSelected = selectedPriorities.includes(pri);
              return (
                <button
                  key={pri}
                  onClick={() => togglePriority(pri)}
                  className={`px-3 py-1.5 rounded-sm text-body-small capitalize transition-colors ${
                    isSelected
                      ? pri === "critical"
                        ? "bg-ember text-white"
                        : "bg-ember-text/20 text-ember-text"
                      : "bg-panel text-muted hover:text-ink"
                  }`}
                >
                  {pri}
                </button>
              );
            })}
            {(selectedCategories.length > 0 || selectedPriorities.length > 0) && (
              <button
                onClick={() => {
                  setSelectedCategories([]);
                  setSelectedPriorities([]);
                }}
                className="text-body-small text-ember-text hover:underline ml-2"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Critical Recommendations */}
        {criticalRecs.length > 0 && activeTab === "active" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-ember" />
              <h2 className="text-body-strong text-ember">Critical Issues</h2>
            </div>
            {criticalRecs.map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                expanded
                onViewDetails={setSelectedRecommendation}
              />
            ))}
          </div>
        )}

        {/* Other Recommendations */}
        {otherRecs.length > 0 ? (
          <div className="space-y-3">
            {criticalRecs.length > 0 && activeTab === "active" && (
              <h2 className="text-body-strong text-muted">Other Recommendations</h2>
            )}
            {otherRecs.map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onViewDetails={setSelectedRecommendation}
              />
            ))}
          </div>
        ) : (
          filteredRecommendations.length === 0 && (
            <Card>
              <div className="p-12 text-center">
                <Sparkles size={48} className="mx-auto text-muted mb-4" />
                <p className="text-body-strong text-ink mb-2">
                  {activeTab === "active"
                    ? "All caught up!"
                    : activeTab === "applied"
                    ? "No applied recommendations yet"
                    : "No dismissed recommendations"}
                </p>
                <p className="text-body-small text-muted">
                  {activeTab === "active"
                    ? "You've addressed all my recommendations. I'll let you know when I find something new."
                    : activeTab === "applied"
                    ? "Applied recommendations will appear here with their actual impact."
                    : "Dismissed recommendations will appear here if you need to revisit them."}
                </p>
              </div>
            </Card>
          )
        )}

        {/* Bottom section: Impact Tracker + Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Impact Tracker */}
          <Card>
            <SectionHeader
              title="Impact Tracker"
              subtitle="See how recommendations performed"
            />
            <div className="p-4 space-y-3">
              {coachRecommendations
                .filter((r) => r.status === "applied" && r.actualImpact)
                .slice(0, 3)
                .map((rec) => {
                  const config = categoryConfig[rec.category];
                  return (
                    <div key={rec.id} className="flex items-center gap-3 p-3 bg-panel rounded-sm">
                      <div className={`w-8 h-8 rounded-full ${config.bgColor} flex items-center justify-center`}>
                        <config.icon size={16} className={config.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-body-small text-ink truncate">{rec.title}</p>
                        <p className="text-body-small text-muted">
                          Applied by {rec.appliedBy}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-number-small text-healthy">{rec.actualImpact?.improvement}</p>
                        <p className="text-body-small text-muted">actual</p>
                      </div>
                    </div>
                  );
                })}
              {coachRecommendations.filter((r) => r.status === "applied").length === 0 && (
                <div className="text-center py-6">
                  <TrendingUp size={24} className="mx-auto text-muted mb-2" />
                  <p className="text-body-small text-muted">Applied recommendations will show their actual impact here</p>
                </div>
              )}
            </div>
          </Card>

          {/* Insights */}
          <Card>
            <SectionHeader
              title="Insights"
              subtitle="Updates and tips from your coach"
            />
            <div className="p-4 space-y-3">
              {coachInsights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        open={!!selectedRecommendation}
        onClose={() => setSelectedRecommendation(null)}
        title={selectedRecommendation?.title || ""}
      >
        {selectedRecommendation && (
          <div className="space-y-6">
            {/* Category and priority */}
            <div className="flex items-center gap-2">
              <Badge tone={priorityConfig[selectedRecommendation.priority].tone}>
                {priorityConfig[selectedRecommendation.priority].label}
              </Badge>
              <span className={categoryConfig[selectedRecommendation.category].color}>
                {categoryConfig[selectedRecommendation.category].label}
              </span>
              {selectedRecommendation.status === "applied" && <Badge tone="healthy">Applied</Badge>}
            </div>

            {/* Explanation */}
            <div className="p-4 bg-panel rounded-sm">
              <p className="text-body text-ink">{selectedRecommendation.explanation}</p>
            </div>

            {/* Impact */}
            <div>
              <p className="text-label-mono text-muted mb-3">ESTIMATED IMPACT</p>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-panel rounded-sm">
                  <p className="text-body-small text-muted">Current</p>
                  <p className="text-number-medium text-ink">{selectedRecommendation.estimatedImpact.currentValue}</p>
                </div>
                <div className="text-center p-3 bg-healthy/5 rounded-sm">
                  <p className="text-body-small text-muted">Projected</p>
                  <p className="text-number-medium text-healthy">{selectedRecommendation.estimatedImpact.projectedValue}</p>
                </div>
                <div className="text-center p-3 bg-healthy/5 rounded-sm">
                  <p className="text-body-small text-muted">Improvement</p>
                  <p className="text-number-medium text-healthy">{selectedRecommendation.estimatedImpact.improvement}</p>
                </div>
              </div>
              <p className="text-body-small text-muted mt-2 text-center">
                Confidence: {selectedRecommendation.estimatedImpact.confidence}
              </p>
            </div>

            {/* Actual impact if applied */}
            {selectedRecommendation.status === "applied" && selectedRecommendation.actualImpact && (
              <div>
                <p className="text-label-mono text-muted mb-3">ACTUAL RESULTS</p>
                <Card className="bg-healthy/5 border-healthy/20">
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={16} className="text-healthy" />
                      <span className="text-body-strong text-healthy">Recommendation successful</span>
                    </div>
                    <p className="text-body text-ink">
                      {selectedRecommendation.actualImpact.metric}: {selectedRecommendation.actualImpact.beforeValue} → {selectedRecommendation.actualImpact.afterValue} ({selectedRecommendation.actualImpact.improvement})
                    </p>
                    {selectedRecommendation.appliedBy && (
                      <p className="text-body-small text-muted mt-2">
                        Applied by {selectedRecommendation.appliedBy} on {new Date(selectedRecommendation.appliedAt!).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Affected resources */}
            {selectedRecommendation.affectedResources.length > 0 && (
              <div>
                <p className="text-label-mono text-muted mb-3">AFFECTED RESOURCES</p>
                <div className="space-y-2">
                  {selectedRecommendation.affectedResources.map((res) => (
                    <div key={res.id} className="flex items-center gap-3 p-3 bg-panel rounded-sm">
                      <span className="text-body-small text-muted capitalize">{res.type}</span>
                      <span className="text-body text-ink">{res.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedRecommendation(null)}>
          {selectedRecommendation && selectedRecommendation.status !== "applied" && (
            <>
              <Button variant="secondary" onClick={() => setSelectedRecommendation(null)}>
                Dismiss
              </Button>
              <Link href={selectedRecommendation.primaryAction.href || "#"}>
                <Button variant="primary" icon={ExternalLink}>
                  {selectedRecommendation.primaryAction.label}
                </Button>
              </Link>
            </>
          )}
          {selectedRecommendation?.status === "applied" && (
            <Button variant="secondary" onClick={() => setSelectedRecommendation(null)}>
              Close
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
