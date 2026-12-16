"use client";

import { useState } from "react";
import { FlaskConical, Plus, Play, Pause, Trophy, TrendingUp, TrendingDown, BarChart3, Eye, Settings, Check } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, StatGrid, Modal, ModalFooter, Toggle } from "@/components/ui";
import {
  abTestStats,
  abTests,
  prompts,
  availableEndpoints,
  type ABTest,
  type ABTestVariant
} from "@/lib/mock";

const statusColors: Record<string, { bg: string; text: string }> = {
  running: { bg: "bg-healthy-tint", text: "text-healthy" },
  paused: { bg: "bg-ember-tint", text: "text-ember-text" },
  completed: { bg: "bg-healthy/20", text: "text-healthy" },
  draft: { bg: "bg-panel", text: "text-muted" },
};

function ProgressBar({ current, target }: { current: number; target: number }) {
  const percent = Math.min((current / target) * 100, 100);
  return (
    <div className="w-full">
      <div className="flex justify-between text-body-small text-muted mb-1">
        <span>{current.toLocaleString()} samples</span>
        <span>{target.toLocaleString()} target</span>
      </div>
      <div className="h-2 bg-panel rounded-full overflow-hidden">
        <div
          className="h-full bg-healthy rounded-full transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function VariantCard({ variant, isWinner, otherVariant }: { variant: ABTestVariant; isWinner?: boolean; otherVariant?: ABTestVariant }) {
  const positiveRate = (variant.metrics.thumbsUp / (variant.metrics.thumbsUp + variant.metrics.thumbsDown)) * 100;
  const otherPositiveRate = otherVariant
    ? (otherVariant.metrics.thumbsUp / (otherVariant.metrics.thumbsUp + otherVariant.metrics.thumbsDown)) * 100
    : null;

  return (
    <Card className={isWinner ? "border-healthy bg-healthy/5" : ""}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {isWinner && <Trophy size={16} className="text-healthy" />}
            <h4 className="text-body-strong text-ink">{variant.name}</h4>
          </div>
          <span className="text-body-small text-muted">{variant.trafficPercent}% traffic</span>
        </div>

        <p className="text-body-small text-muted mb-4">{variant.description}</p>

        {variant.promptVersion && (
          <p className="text-body-small text-muted mb-2">Prompt: {variant.promptVersion}</p>
        )}
        {variant.model && (
          <p className="text-body-small text-muted mb-2">Model: {variant.model}</p>
        )}

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="p-2 bg-panel rounded-sm text-center">
            <p className={`text-number-medium ${otherVariant && variant.metrics.qualityScore > otherVariant.metrics.qualityScore ? "text-healthy" : "text-ink"}`}>
              {variant.metrics.qualityScore}%
            </p>
            <p className="text-body-small text-muted">Quality</p>
          </div>
          <div className="p-2 bg-panel rounded-sm text-center">
            <p className={`text-number-medium ${otherVariant && variant.metrics.avgLatency < otherVariant.metrics.avgLatency ? "text-healthy" : "text-ink"}`}>
              {variant.metrics.avgLatency}ms
            </p>
            <p className="text-body-small text-muted">Latency</p>
          </div>
          <div className="p-2 bg-panel rounded-sm text-center">
            <p className={`text-number-medium ${otherVariant && variant.metrics.avgCost < otherVariant.metrics.avgCost ? "text-healthy" : "text-ink"}`}>
              ${variant.metrics.avgCost.toFixed(4)}
            </p>
            <p className="text-body-small text-muted">Avg cost</p>
          </div>
          <div className="p-2 bg-panel rounded-sm text-center">
            <p className={`text-number-medium ${otherPositiveRate && positiveRate > otherPositiveRate ? "text-healthy" : "text-ink"}`}>
              {positiveRate.toFixed(1)}%
            </p>
            <p className="text-body-small text-muted">Positive</p>
          </div>
        </div>

        {variant.metrics.conversionRate !== undefined && (
          <div className="mt-3 p-2 bg-panel rounded-sm text-center">
            <p className={`text-number-medium ${otherVariant?.metrics.conversionRate && variant.metrics.conversionRate > otherVariant.metrics.conversionRate ? "text-healthy" : "text-ink"}`}>
              {variant.metrics.conversionRate}%
            </p>
            <p className="text-body-small text-muted">Conversion rate</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-line">
          <div className="flex items-center gap-4 text-body-small">
            <span className="text-healthy">+{variant.metrics.thumbsUp}</span>
            <span className="text-ember">-{variant.metrics.thumbsDown}</span>
          </div>
          <span className="text-body-small text-muted">{variant.metrics.requests.toLocaleString()} requests</span>
        </div>
      </div>
    </Card>
  );
}

export default function ExperimentsPage() {
  const [showTest, setShowTest] = useState<ABTest | null>(null);
  const [showNewTest, setShowNewTest] = useState(false);

  const runningTests = abTests.filter(t => t.status === "running");
  const completedTests = abTests.filter(t => t.status === "completed");

  return (
    <AppShell
      section="OPTIMIZE"
      title="A/B Testing"
      action={{ label: "New experiment", icon: Plus, onClick: () => setShowNewTest(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={abTestStats} />

        {/* Running experiments */}
        <Card>
          <SectionHeader
            title={`Running Experiments (${runningTests.length})`}
            subtitle="Live tests comparing prompts and models"
          />
          <div className="divide-y divide-line">
            {runningTests.map((test) => (
              <div
                key={test.id}
                className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                onClick={() => setShowTest(test)}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <FlaskConical size={16} className="text-healthy" />
                      <h3 className="text-body-strong text-ink">{test.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[test.status].bg} ${statusColors[test.status].text}`}>
                        {test.status}
                      </span>
                    </div>
                    <p className="text-body-small text-muted">{test.description}</p>
                    <p className="text-body-small text-muted mt-1">
                      Endpoint: {test.endpoint} · Started: {test.startedAt}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" icon={Pause}>Pause</Button>
                    <Button variant="secondary" icon={Eye}>Details</Button>
                  </div>
                </div>

                <ProgressBar current={test.currentSampleSize} target={test.targetSampleSize} />

                <div className="grid grid-cols-2 gap-4 mt-4">
                  {test.variants.map((variant, i) => (
                    <VariantCard
                      key={variant.id}
                      variant={variant}
                      otherVariant={test.variants[i === 0 ? 1 : 0]}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Completed experiments */}
        <Card>
          <SectionHeader
            title={`Completed (${completedTests.length})`}
            subtitle="Past experiments with results"
          />
          <div className="divide-y divide-line">
            {completedTests.map((test) => {
              const winner = test.variants.find(v => v.id === test.winningVariant);
              const loser = test.variants.find(v => v.id !== test.winningVariant);

              return (
                <div
                  key={test.id}
                  className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                  onClick={() => setShowTest(test)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Trophy size={16} className="text-healthy" />
                        <h3 className="text-body-strong text-ink">{test.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[test.status].bg} ${statusColors[test.status].text}`}>
                          completed
                        </span>
                      </div>
                      <p className="text-body-small text-muted">{test.description}</p>
                      <p className="text-body-small text-muted mt-1">
                        {test.startedAt} → {test.endedAt} · {test.currentSampleSize.toLocaleString()} samples
                      </p>
                    </div>
                    <div className="text-right">
                      {winner && (
                        <>
                          <p className="text-body-strong text-healthy">Winner: {winner.name}</p>
                          <p className="text-body-small text-muted">{test.confidenceLevel}% confidence</p>
                        </>
                      )}
                    </div>
                  </div>

                  {winner && loser && (
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <VariantCard variant={winner} isWinner otherVariant={loser} />
                      <VariantCard variant={loser} otherVariant={winner} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Test Detail Modal */}
      <Modal
        open={!!showTest}
        onClose={() => setShowTest(null)}
        title={showTest?.name || "Experiment"}
      >
        {showTest && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body text-muted">{showTest.description}</p>
                <p className="text-body-small text-muted mt-1">Endpoint: {showTest.endpoint}</p>
              </div>
              <span className={`px-3 py-1 rounded text-body font-medium ${statusColors[showTest.status].bg} ${statusColors[showTest.status].text}`}>
                {showTest.status}
              </span>
            </div>

            {/* Progress */}
            <Card className="bg-panel">
              <div className="p-4">
                <ProgressBar current={showTest.currentSampleSize} target={showTest.targetSampleSize} />
                <div className="flex justify-between mt-3 text-body-small text-muted">
                  <span>Started: {showTest.startedAt}</span>
                  {showTest.endedAt && <span>Ended: {showTest.endedAt}</span>}
                </div>
              </div>
            </Card>

            {/* Winner announcement */}
            {showTest.winningVariant && (
              <Card className="bg-healthy/10 border-healthy/20">
                <div className="p-4 flex items-center gap-3">
                  <Trophy size={24} className="text-healthy" />
                  <div>
                    <p className="text-body-strong text-healthy">
                      Winner: {showTest.variants.find(v => v.id === showTest.winningVariant)?.name}
                    </p>
                    <p className="text-body-small text-muted">
                      {showTest.confidenceLevel}% statistical confidence
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* Variants */}
            <div>
              <p className="text-label-mono text-muted mb-3">VARIANTS</p>
              <div className="space-y-4">
                {showTest.variants.map((variant, i) => (
                  <VariantCard
                    key={variant.id}
                    variant={variant}
                    isWinner={variant.id === showTest.winningVariant}
                    otherVariant={showTest.variants[i === 0 ? 1 : 0]}
                  />
                ))}
              </div>
            </div>

            {/* Statistical summary */}
            <Card className="bg-panel">
              <div className="p-4">
                <p className="text-label-mono text-muted mb-3">STATISTICAL SUMMARY</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-body-small text-muted">Total samples</p>
                    <p className="text-number-medium text-ink">{showTest.currentSampleSize.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-body-small text-muted">Target samples</p>
                    <p className="text-number-medium text-ink">{showTest.targetSampleSize.toLocaleString()}</p>
                  </div>
                  {showTest.confidenceLevel && (
                    <div>
                      <p className="text-body-small text-muted">Confidence level</p>
                      <p className="text-number-medium text-healthy">{showTest.confidenceLevel}%</p>
                    </div>
                  )}
                  <div>
                    <p className="text-body-small text-muted">Test duration</p>
                    <p className="text-number-medium text-ink">
                      {showTest.endedAt ? `${showTest.startedAt} - ${showTest.endedAt}` : `Since ${showTest.startedAt}`}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={() => setShowTest(null)}>
          {showTest?.status === "running" && (
            <>
              <Button variant="secondary" icon={Pause}>Pause test</Button>
              <Button variant="ember">End test early</Button>
            </>
          )}
          {showTest?.status === "completed" && showTest.winningVariant && (
            <Button variant="primary" icon={Check}>
              Deploy winner to production
            </Button>
          )}
          <Button variant="secondary" onClick={() => setShowTest(null)}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* New Test Modal */}
      <Modal
        open={showNewTest}
        onClose={() => setShowNewTest(false)}
        title="Create A/B test"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Test name</label>
            <input
              type="text"
              placeholder="e.g., Conversational vs Direct Tone"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Description</label>
            <textarea
              placeholder="What hypothesis are you testing?"
              className="w-full h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Endpoint</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select endpoint...</option>
              {availableEndpoints.map(ep => (
                <option key={ep} value={ep}>{ep}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">TEST TYPE</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="testType" defaultChecked className="sr-only peer" />
                <div className="peer-checked:text-ember">
                  <p className="text-body-strong text-ink">Prompt versions</p>
                  <p className="text-body-small text-muted">Compare different prompt templates</p>
                </div>
              </label>
              <label className="p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="testType" className="sr-only peer" />
                <div className="peer-checked:text-ember">
                  <p className="text-body-strong text-ink">Models</p>
                  <p className="text-body-small text-muted">Compare different LLM models</p>
                </div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Control (Variant A)</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="">Select prompt version...</option>
                {prompts.flatMap(p => p.versions.map(v => (
                  <option key={v.id} value={v.id}>{p.name} - {v.version}</option>
                )))}
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Treatment (Variant B)</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="">Select prompt version...</option>
                {prompts.flatMap(p => p.versions.map(v => (
                  <option key={v.id} value={v.id}>{p.name} - {v.version}</option>
                )))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Traffic split</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="50-50">50% / 50%</option>
                <option value="70-30">70% / 30%</option>
                <option value="90-10">90% / 10%</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Target sample size</label>
              <input
                type="number"
                defaultValue={10000}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
            </div>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">SUCCESS METRICS</p>
            <div className="space-y-2">
              {["Quality score", "Latency", "Cost per request", "User feedback (thumbs up/down)", "Conversion rate"].map(metric => (
                <label key={metric} className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked={metric !== "Conversion rate"} className="rounded" />
                  <span className="text-body text-ink">{metric}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewTest(false)}>
          <Button variant="secondary">Save as draft</Button>
          <Button variant="primary" icon={Play} onClick={() => setShowNewTest(false)}>
            Start experiment
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
