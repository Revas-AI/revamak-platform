"use client";

import { useState, useRef } from "react";
import { CheckCircle, AlertTriangle, Eye, ThumbsUp, ThumbsDown, TrendingUp, TrendingDown, Settings, Plus, Download, Flag, Bell, RotateCcw, Clock, Loader2, ChevronDown, X } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, StatGrid, Modal, ModalFooter, SegmentedControl, Toggle } from "@/components/ui";
import {
  qualityStats,
  qualityByEndpoint,
  qualitySamplesExtended,
  qualityAlertRules,
  qualityTrendData,
  qualityGateConfigs,
  qualityAlertHistory,
  type QualitySample,
  type QualityGateConfig,
  type QualityAlertEvent
} from "@/lib/mock";

const tabs = [
  { value: "all" as const, label: "All" },
  { value: "low" as const, label: "Low scores" },
  { value: "flagged" as const, label: "Flagged" },
];

const scoreRanges = [
  { value: "all", label: "All scores" },
  { value: "below90", label: "Below 90%" },
  { value: "90to95", label: "90-95%" },
  { value: "above95", label: "Above 95%" },
];

function ScoreBadge({ score, gate }: { score: number; gate: number }) {
  const isBelow = score < gate;
  return (
    <span className={`text-number-medium ${isBelow ? "text-ember-text" : "text-healthy"}`}>
      {score.toFixed(1)}%
    </span>
  );
}

function MiniTrend({ data }: { data: number[] }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const isUp = data[data.length - 1] > data[0];

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-end gap-0.5 h-4">
        {data.map((val, i) => (
          <div
            key={i}
            className={`w-1 rounded-t-sm ${isUp ? "bg-healthy" : "bg-ember"}`}
            style={{ height: `${((val - min) / range) * 100}%`, minHeight: 2 }}
          />
        ))}
      </div>
      {isUp ? (
        <TrendingUp size={12} className="text-healthy" />
      ) : (
        <TrendingDown size={12} className="text-ember" />
      )}
    </div>
  );
}

function BreakdownScores({ breakdown }: { breakdown: QualitySample["breakdown"] }) {
  const getColor = (value: number) => {
    if (value >= 95) return "text-healthy";
    if (value >= 90) return "text-ember-text";
    return "text-ember";
  };

  return (
    <div className="flex items-center gap-4 text-body-small">
      <span><span className="text-muted">R:</span> <span className={getColor(breakdown.relevance)}>{breakdown.relevance}</span></span>
      <span><span className="text-muted">A:</span> <span className={getColor(breakdown.accuracy)}>{breakdown.accuracy}</span></span>
      <span><span className="text-muted">C:</span> <span className={getColor(breakdown.completeness)}>{breakdown.completeness}</span></span>
      <span><span className="text-muted">L:</span> <span className={getColor(breakdown.clarity)}>{breakdown.clarity}</span></span>
    </div>
  );
}

// Quality trend chart component
function QualityTrendChart({ endpoint }: { endpoint: string | null }) {
  const gate = endpoint
    ? qualityByEndpoint.find(e => e.endpoint === endpoint)?.gate || 95.5
    : 95.5;

  const minScore = Math.min(...qualityTrendData.map(d => d.score)) - 2;
  const maxScore = 100;
  const range = maxScore - minScore;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-ember" />
            <span className="text-body-small text-muted">Quality score</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-ember-text" />
            <span className="text-body-small text-muted">Gate threshold ({gate}%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-healthy" />
            <span className="text-body-small text-muted">Deployment</span>
          </div>
        </div>
        <select className="h-8 px-2 bg-panel border border-line rounded text-body-small text-ink">
          <option value="24h">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </div>

      {/* Chart area */}
      <div className="relative h-48">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-0 w-10 flex flex-col justify-between text-body-small text-muted">
          <span>100%</span>
          <span>{Math.round((maxScore + minScore) / 2)}%</span>
          <span>{Math.round(minScore)}%</span>
        </div>

        {/* Chart content */}
        <div className="ml-12 relative h-full border-l border-b border-line">
          {/* Gate threshold line */}
          <div
            className="absolute w-full border-t border-dashed border-amber-500"
            style={{ bottom: `${((gate - minScore) / range) * 100}%` }}
          >
            <span className="absolute right-0 -top-3 text-body-small text-ember-text">
              Gate {gate}%
            </span>
          </div>

          {/* Data points and line */}
          <svg className="absolute inset-0 w-full h-full overflow-visible">
            {/* Line path */}
            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-ember"
              points={qualityTrendData.map((d, i) => {
                const x = (i / (qualityTrendData.length - 1)) * 100;
                const y = 100 - ((d.score - minScore) / range) * 100;
                return `${x}%,${y}%`;
              }).join(" ")}
            />
            {/* Data points */}
            {qualityTrendData.map((d, i) => {
              const x = (i / (qualityTrendData.length - 1)) * 100;
              const y = 100 - ((d.score - minScore) / range) * 100;
              return (
                <g key={i}>
                  <circle
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r="4"
                    className={d.score < gate ? "fill-ember" : "fill-healthy"}
                  />
                  {d.deployment && (
                    <circle
                      cx={`${x}%`}
                      cy={`${y}%`}
                      r="8"
                      className="fill-blue-500"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* X-axis labels */}
          <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-body-small text-muted">
            {qualityTrendData.filter((_, i) => i % 3 === 0).map((d, i) => (
              <span key={i}>{d.time}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Deployment marker legend */}
      {qualityTrendData.some(d => d.deployment) && (
        <div className="mt-8 p-3 bg-panel rounded-sm">
          <p className="text-body-small text-muted mb-2">Deployments in this period:</p>
          <div className="flex flex-wrap gap-2">
            {qualityTrendData.filter(d => d.deployment).map((d, i) => (
              <span key={i} className="px-2 py-1 bg-panel text-muted rounded text-body-small">
                {d.time}: {d.deployment?.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function QualityPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [showSample, setShowSample] = useState<QualitySample | null>(null);
  const [filterEndpoint, setFilterEndpoint] = useState<string | null>(null);
  const [filterScoreRange, setFilterScoreRange] = useState("all");
  const [showGateConfig, setShowGateConfig] = useState<QualityGateConfig | null>(null);
  const [showAlertConfig, setShowAlertConfig] = useState(false);
  const [showAlertHistory, setShowAlertHistory] = useState(false);
  const [flaggedSamples, setFlaggedSamples] = useState<Set<string>>(new Set());
  const [isExporting, setIsExporting] = useState(false);
  const [showTestGate, setShowTestGate] = useState(false);
  const [testResult, setTestResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [highlightSamples, setHighlightSamples] = useState(false);

  const samplesRef = useRef<HTMLDivElement>(null);

  const filteredSamples = qualitySamplesExtended.filter((sample) => {
    if (filterEndpoint && sample.endpoint !== filterEndpoint) return false;
    if (activeTab === "low" && sample.score >= 90) return false;
    if (activeTab === "flagged" && !flaggedSamples.has(sample.id)) return false;
    if (filterScoreRange === "below90" && sample.score >= 90) return false;
    if (filterScoreRange === "90to95" && (sample.score < 90 || sample.score >= 95)) return false;
    if (filterScoreRange === "above95" && sample.score < 95) return false;
    return true;
  });

  const handleExportSamples = async () => {
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsExporting(false);
    // In real app, would trigger download
  };

  const handleViewSamples = (endpoint: string) => {
    setFilterEndpoint(endpoint);
    setActiveTab("low"); // Show low scores by default for investigation
    setHighlightSamples(true);

    // Scroll to samples section
    setTimeout(() => {
      samplesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    // Remove highlight after animation
    setTimeout(() => {
      setHighlightSamples(false);
    }, 2000);
  };

  const handleTestGate = async () => {
    setShowTestGate(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setTestResult({ score: 94.2, passed: false });
  };

  const toggleFlagSample = (id: string) => {
    setFlaggedSamples(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <AppShell
      section="OPERATE"
      title="Quality Monitoring"
      action={{ label: "Configure alerts", icon: Bell, onClick: () => setShowAlertConfig(true) }}
    >
      <div className="space-y-6">
        {/* Stats row */}
        <StatGrid stats={qualityStats} />

        {/* Drifting alert */}
        {qualityByEndpoint.some(ep => ep.status.tone === "alert") && (
          <Card variant="alert">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" role="alert">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-ember-text flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-body-strong text-ember-text mb-1">Quality drift detected</h3>
                  <p className="text-body text-ink">
                    doc-extractor is scoring 94.6% (below the 95.5% gate).
                    Auto-rollback is armed and will trigger in 4 minutes if quality doesn&apos;t recover.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <Button variant="secondary" icon={Eye} onClick={() => handleViewSamples("doc-extractor")}>
                  View samples
                </Button>
                <Button variant="ember" icon={RotateCcw}>
                  Roll back now
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Quality trend chart */}
        <Card>
          <SectionHeader
            title="Quality over time"
            subtitle={filterEndpoint || "All endpoints"}
            trailing={
              filterEndpoint && (
                <Button variant="secondary" onClick={() => setFilterEndpoint(null)}>
                  Show all endpoints
                </Button>
              )
            }
          />
          <QualityTrendChart endpoint={filterEndpoint} />
        </Card>

        {/* Endpoints quality + Alert history */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 xl:gap-6">
          {/* Endpoints quality */}
          <Card>
            <SectionHeader
              title="Endpoints"
              subtitle="Quality scores vs gates · Click to configure"
            />

            {/* Table for desktop/tablet */}
            <div className="hidden md:block">
              <DataTable
                columns={[
                  { key: "endpoint", header: "Endpoint", className: "w-40" },
                  {
                    key: "score",
                    header: "Score",
                    className: "w-20",
                    render: (item) => (
                      <span className={`text-number-medium ${item.score >= item.gate ? "text-healthy" : "text-ember"}`}>
                        {item.score.toFixed(1)}%
                      </span>
                    )
                  },
                  {
                    key: "gate",
                    header: "Gate",
                    className: "w-20",
                    render: (item) => <span className="text-number text-muted">{item.gate}%</span>
                  },
                  {
                    key: "delta",
                    header: "Delta",
                    className: "w-20",
                    render: (item) => {
                      const delta = item.score - item.gate;
                      return (
                        <span className={`text-number-medium ${delta >= 0 ? "text-healthy" : "text-ember"}`}>
                          {delta >= 0 ? "+" : ""}{delta.toFixed(1)}%
                        </span>
                      );
                    }
                  },
                  {
                    key: "trend",
                    header: "7d",
                    className: "w-16",
                    render: (item) => <MiniTrend data={item.trend} />
                  },
                  {
                    key: "samples",
                    header: "Samples",
                    className: "w-20",
                    render: (item) => <span className="text-number text-muted">{item.samples.toLocaleString()}</span>
                  },
                  {
                    key: "status",
                    header: "Status",
                    className: "w-24",
                    render: (item) => <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  },
                  {
                    key: "config",
                    header: "",
                    className: "w-10",
                    render: (item) => (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const config = qualityGateConfigs.find(c => c.endpoint === item.endpoint);
                          if (config) setShowGateConfig(config);
                        }}
                        className="p-1.5 rounded text-muted hover:text-ink hover:bg-panel"
                      >
                        <Settings size={14} />
                      </button>
                    )
                  },
                ]}
                data={qualityByEndpoint}
                keyField="endpoint"
                onRowClick={(item) => setFilterEndpoint(item.endpoint)}
              />
            </div>

            {/* List rows for phone */}
            <div className="md:hidden">
              <ListRowGroup>
                {qualityByEndpoint.map((ep) => (
                  <ListRow
                    key={ep.endpoint}
                    title={ep.endpoint}
                    meta={`${ep.score.toFixed(1)}% vs ${ep.gate}% gate · ${ep.samples.toLocaleString()} samples`}
                    trailing={<Badge tone={ep.status.tone}>{ep.status.label}</Badge>}
                    onClick={() => setFilterEndpoint(ep.endpoint)}
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>

          {/* Alert history */}
          <Card>
            <SectionHeader
              title="Alert history"
              subtitle="Recent quality events"
              trailing={
                <Button variant="secondary" onClick={() => setShowAlertHistory(true)}>
                  View all
                </Button>
              }
            />
            <ListRowGroup>
              {qualityAlertHistory.slice(0, 4).map((event) => (
                <ListRow
                  key={event.id}
                  title={
                    <span className="inline-flex items-center gap-2">
                      {event.type === "drift_detected" && <AlertTriangle size={14} className="text-ember-text" />}
                      {event.type === "rollback_triggered" && <RotateCcw size={14} className="text-ember" />}
                      {event.type === "recovered" && <CheckCircle size={14} className="text-healthy" />}
                      {event.type === "acknowledged" && <Clock size={14} className="text-muted" />}
                      <span>{event.endpoint}</span>
                    </span>
                  }
                  meta={`${event.timestamp} · ${event.score}% vs ${event.gate}%`}
                  trailing={
                    <Badge tone={event.severity === "critical" ? "alert" : event.severity === "warning" ? "neutral" : "healthy"}>
                      {event.type.replace("_", " ")}
                    </Badge>
                  }
                />
              ))}
            </ListRowGroup>
          </Card>
        </div>

        {/* Sample evaluations */}
        <div ref={samplesRef} className={`rounded-lg transition-all duration-500 ${highlightSamples ? "ring-2 ring-ember ring-offset-2" : ""}`}>
          <Card>
            <SectionHeader
              title={filterEndpoint ? `Samples from ${filterEndpoint}` : "Sample evaluations"}
              subtitle={filterEndpoint ? `${filteredSamples.length} samples · Showing low scores for investigation` : "Recent LLM-judged samples"}
            trailing={
              <div className="flex items-center gap-2">
                {/* Score range filter */}
                <select
                  value={filterScoreRange}
                  onChange={(e) => setFilterScoreRange(e.target.value)}
                  className="h-9 px-3 bg-card border border-line rounded-sm text-body-small text-ink"
                >
                  {scoreRanges.map(range => (
                    <option key={range.value} value={range.value}>{range.label}</option>
                  ))}
                </select>

                {filterEndpoint && (
                  <Button variant="secondary" onClick={() => setFilterEndpoint(null)}>
                    Clear filter
                  </Button>
                )}

                <Button
                  variant="secondary"
                  icon={Download}
                  onClick={handleExportSamples}
                  disabled={isExporting}
                >
                  {isExporting ? "Exporting..." : "Export"}
                </Button>

                <SegmentedControl
                  options={tabs}
                  value={activeTab}
                  onChange={setActiveTab}
                />
              </div>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "timestamp", header: "Time", className: "w-24" },
                { key: "endpoint", header: "Endpoint", className: "w-36" },
                {
                  key: "input",
                  header: "Input",
                  render: (item) => (
                    <span className="text-body text-ink line-clamp-1">{item.input}</span>
                  )
                },
                {
                  key: "score",
                  header: "Score",
                  className: "w-20",
                  render: (item) => (
                    <span className={`text-number-medium ${item.score >= 95 ? "text-healthy" : item.score >= 90 ? "text-ember-text" : "text-ember"}`}>
                      {item.score.toFixed(1)}%
                    </span>
                  )
                },
                {
                  key: "breakdown",
                  header: "R / A / C / L",
                  className: "w-32",
                  render: (item) => (
                    <span className="text-number text-muted">
                      {item.breakdown.relevance} / {item.breakdown.accuracy} / {item.breakdown.completeness} / {item.breakdown.clarity}
                    </span>
                  )
                },
                {
                  key: "evaluator",
                  header: "Evaluator",
                  className: "w-24",
                  render: (item) => (
                    <Badge tone={item.evaluator === "human" ? "promoted" : "neutral"}>
                      {item.evaluator}
                    </Badge>
                  )
                },
                {
                  key: "actions",
                  header: "",
                  className: "w-16",
                  render: (item) => (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleFlagSample(item.id); }}
                        className={`p-1.5 rounded hover:bg-panel ${flaggedSamples.has(item.id) ? "text-ember" : "text-muted"}`}
                      >
                        <Flag size={14} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setShowSample(item); }}
                        className="p-1.5 rounded text-muted hover:bg-panel"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  )
                },
              ]}
              data={filteredSamples}
              keyField="id"
              onRowClick={(item) => setShowSample(item)}
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {filteredSamples.map((sample) => (
                <ListRow
                  key={sample.id}
                  title={
                    <span className="truncate block max-w-[200px]">{sample.input}</span>
                  }
                  meta={`${sample.endpoint} · ${sample.timestamp}`}
                  trailing={
                    <div className="flex items-center gap-2">
                      {flaggedSamples.has(sample.id) && <Flag size={12} className="text-ember" />}
                      <span className={`text-number-medium ${sample.score >= 95 ? "text-healthy" : sample.score >= 90 ? "text-ember-text" : "text-ember-text"}`}>
                        {sample.score.toFixed(1)}%
                      </span>
                    </div>
                  }
                  onClick={() => setShowSample(sample)}
                />
              ))}
            </ListRowGroup>
          </div>

          {/* Samples summary */}
          <div className="p-4 border-t border-line">
            <div className="flex items-center justify-between text-body-small text-muted">
              <span>Showing {filteredSamples.length} samples · {flaggedSamples.size} flagged for review</span>
              {flaggedSamples.size > 0 && (
                <Button variant="secondary" onClick={() => setActiveTab("flagged")}>
                  View flagged samples
                </Button>
              )}
            </div>
          </div>
          </Card>
        </div>

        {/* Alert rules */}
        <Card>
          <SectionHeader
            title="Alert rules"
            subtitle="Automated quality monitoring"
            trailing={
              <Button variant="primary" icon={Plus} onClick={() => setShowAlertConfig(true)}>
                Add rule
              </Button>
            }
          />
          <ListRowGroup>
            {qualityAlertRules.map((rule) => (
              <ListRow
                key={rule.id}
                title={rule.name}
                meta={`${rule.type === "quality_drift" ? `>${rule.threshold}% drop` : `>${rule.threshold}ms`} for ${rule.duration}min → ${rule.channels.join(", ")}`}
                trailing={
                  <div className="flex items-center gap-2">
                    {rule.autoRollback && (
                      <Badge tone="neutral">Auto-rollback</Badge>
                    )}
                    <Toggle checked={rule.enabled} onChange={() => console.log("Toggle rule")} />
                  </div>
                }
              />
            ))}
          </ListRowGroup>
        </Card>
      </div>

      {/* Sample Detail Modal */}
      <Modal
        open={!!showSample}
        onClose={() => setShowSample(null)}
        title="Sample evaluation"
      >
        {showSample && (
          <div className="space-y-6">
            {/* Score header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-small text-muted">{showSample.endpoint}</p>
                <p className="text-body-small text-muted">{showSample.timestamp}</p>
              </div>
              <div className="text-center">
                <p className={`text-number-xlarge ${showSample.score >= 95 ? "text-healthy" : showSample.score >= 90 ? "text-ember-text" : "text-ember-text"}`}>
                  {showSample.score.toFixed(1)}%
                </p>
                <Badge tone={showSample.evaluator === "human" ? "promoted" : "neutral"}>
                  {showSample.evaluator}
                </Badge>
              </div>
            </div>

            {/* Input */}
            <div>
              <p className="text-label-mono text-muted mb-2">INPUT</p>
              <Card className="bg-panel">
                <p className="text-body text-ink whitespace-pre-wrap">{showSample.input}</p>
              </Card>
            </div>

            {/* Output */}
            <div>
              <p className="text-label-mono text-muted mb-2">OUTPUT</p>
              <Card className="bg-panel">
                <p className="text-body text-ink whitespace-pre-wrap">{showSample.output}</p>
              </Card>
            </div>

            {/* Score breakdown */}
            <div>
              <p className="text-label-mono text-muted mb-2">SCORE BREAKDOWN</p>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(showSample.breakdown).map(([key, value]) => (
                  <div key={key} className="p-3 bg-panel rounded-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-body-small text-muted capitalize">{key}</span>
                      <span className={`text-number-medium ${value >= 95 ? "text-healthy" : value >= 90 ? "text-ember-text" : "text-ember-text"}`}>
                        {value}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-card rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${value >= 95 ? "bg-healthy" : value >= 90 ? "bg-ember-text" : "bg-ember"}`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Feedback actions */}
            <div className="border-t border-line pt-4">
              <p className="text-body-small text-muted mb-3">Provide feedback on this evaluation</p>
              <div className="flex gap-2">
                <Button variant="secondary" icon={ThumbsUp} className="flex-1">
                  Agree
                </Button>
                <Button variant="secondary" icon={ThumbsDown} className="flex-1">
                  Disagree
                </Button>
                <Button
                  variant="secondary"
                  icon={Flag}
                  className={flaggedSamples.has(showSample.id) ? "text-ember" : ""}
                  onClick={() => toggleFlagSample(showSample.id)}
                >
                  {flaggedSamples.has(showSample.id) ? "Unflag" : "Flag for review"}
                </Button>
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setShowSample(null)}>
          <Button variant="primary" onClick={() => setShowSample(null)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>

      {/* Quality Gate Configuration Modal */}
      <Modal
        open={!!showGateConfig}
        onClose={() => { setShowGateConfig(null); setTestResult(null); setShowTestGate(false); }}
        title={`Quality gate: ${showGateConfig?.endpoint || ""}`}
      >
        {showGateConfig && (
          <div className="space-y-6">
            {/* Current status */}
            <div className="p-4 bg-panel rounded-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-small text-muted">Current score</p>
                  <p className="text-number-large text-ink">
                    {qualityByEndpoint.find(e => e.endpoint === showGateConfig.endpoint)?.score.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-body-small text-muted">Gate threshold</p>
                  <p className="text-number-large text-ink">{(showGateConfig.minScore * 100).toFixed(1)}%</p>
                </div>
                <Badge tone={
                  (qualityByEndpoint.find(e => e.endpoint === showGateConfig.endpoint)?.score || 0) >= showGateConfig.minScore * 100
                    ? "healthy" : "alert"
                }>
                  {(qualityByEndpoint.find(e => e.endpoint === showGateConfig.endpoint)?.score || 0) >= showGateConfig.minScore * 100
                    ? "Passing" : "Failing"}
                </Badge>
              </div>
            </div>

            {/* Gate settings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-body-small text-muted block mb-2">Minimum quality score</label>
                <input
                  type="number"
                  defaultValue={showGateConfig.minScore}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
                <p className="text-body-small text-muted mt-1">0.0 - 1.0 (currently {showGateConfig.minScore})</p>
              </div>
              <div>
                <label className="text-body-small text-muted block mb-2">Sampling rate</label>
                <input
                  type="number"
                  defaultValue={showGateConfig.samplingRate}
                  min={1}
                  max={100}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
                <p className="text-body-small text-muted mt-1">1-100% of requests</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-body-small text-muted block mb-2">Evaluation method</label>
                <select
                  defaultValue={showGateConfig.evaluationMethod}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="llm-judge">LLM Judge</option>
                  <option value="automated">Automated (regex/exact match)</option>
                  <option value="human">Human review</option>
                </select>
              </div>
              <div>
                <label className="text-body-small text-muted block mb-2">Evaluation frequency</label>
                <select
                  defaultValue={showGateConfig.evaluationFrequency}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="1min">Every minute</option>
                  <option value="5min">Every 5 minutes</option>
                  <option value="10min">Every 10 minutes</option>
                  <option value="30min">Every 30 minutes</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-2">Evaluation rubric / criteria</label>
              <textarea
                defaultValue={showGateConfig.rubric}
                className="w-full h-24 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
                placeholder="Describe how the LLM judge should evaluate responses..."
              />
            </div>

            {/* Auto-rollback settings */}
            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-body-strong text-ink">Auto-rollback on drift</p>
                  <p className="text-body-small text-muted">Automatically revert to last good deployment</p>
                </div>
                <Toggle checked={showGateConfig.autoRollback} onChange={() => {}} />
              </div>

              {showGateConfig.autoRollback && (
                <div className="grid grid-cols-2 gap-4 p-4 bg-panel rounded-sm">
                  <div>
                    <label className="text-body-small text-muted block mb-2">Rollback threshold</label>
                    <input
                      type="number"
                      defaultValue={showGateConfig.rollbackThreshold}
                      step={0.5}
                      className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                    <p className="text-body-small text-muted mt-1">% below gate</p>
                  </div>
                  <div>
                    <label className="text-body-small text-muted block mb-2">Duration before rollback</label>
                    <input
                      type="number"
                      defaultValue={showGateConfig.rollbackDuration}
                      className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                    <p className="text-body-small text-muted mt-1">minutes</p>
                  </div>
                </div>
              )}
            </div>

            {/* Test configuration */}
            {showTestGate && (
              <div className="border-t border-line pt-4">
                <p className="text-label-mono text-muted mb-2">TEST RESULT</p>
                {testResult ? (
                  <div className={`p-4 rounded-sm ${testResult.passed ? "bg-healthy/10 border border-healthy/20" : "bg-ember-tint border border-ember/20"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {testResult.passed ? (
                          <CheckCircle size={20} className="text-healthy" />
                        ) : (
                          <X size={20} className="text-ember" />
                        )}
                        <span className="text-body-strong text-ink">
                          {testResult.passed ? "Gate would pass" : "Gate would fail"}
                        </span>
                      </div>
                      <span className="text-number-medium text-ink">{testResult.score.toFixed(1)}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 flex items-center justify-center">
                    <Loader2 size={24} className="animate-spin text-ember" />
                    <span className="ml-2 text-body text-muted">Running test evaluation...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => { setShowGateConfig(null); setTestResult(null); setShowTestGate(false); }}>
          <Button variant="secondary" onClick={handleTestGate}>
            Test with sample
          </Button>
          <Button variant="primary" onClick={() => { setShowGateConfig(null); setTestResult(null); setShowTestGate(false); }}>
            Save configuration
          </Button>
        </ModalFooter>
      </Modal>

      {/* Alert Configuration Modal */}
      <Modal
        open={showAlertConfig}
        onClose={() => setShowAlertConfig(false)}
        title="Configure quality alerts"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Alert name</label>
            <input
              type="text"
              placeholder="e.g., Critical quality drop"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Alert type</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="quality_drift">Quality drift</option>
                <option value="latency_slo">Latency SLO breach</option>
                <option value="error_rate">Error rate spike</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Threshold</label>
              <input
                type="number"
                placeholder="e.g., 1.0"
                step={0.5}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">% below gate</p>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Duration before alert</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
            </select>
          </div>

          <div>
            <label className="text-label-mono text-muted block mb-2">NOTIFICATION CHANNELS</label>
            <div className="space-y-2">
              {["email", "slack", "pagerduty", "webhook"].map((channel) => (
                <label key={channel} className="flex items-center gap-3 p-3 bg-panel rounded-sm cursor-pointer">
                  <input type="checkbox" defaultChecked={channel !== "pagerduty" && channel !== "webhook"} className="rounded" />
                  <span className="text-body text-ink capitalize">{channel}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-panel rounded-sm">
            <div>
              <p className="text-body-strong text-ink">Enable auto-rollback</p>
              <p className="text-body-small text-muted">Automatically revert when this alert fires</p>
            </div>
            <Toggle checked={false} onChange={() => {}} />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAlertConfig(false)}>
          <Button variant="primary" onClick={() => setShowAlertConfig(false)}>
            Create alert rule
          </Button>
        </ModalFooter>
      </Modal>

      {/* Alert History Modal */}
      <Modal
        open={showAlertHistory}
        onClose={() => setShowAlertHistory(false)}
        title="Alert history"
      >
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {qualityAlertHistory.map((event) => (
            <div key={event.id} className={`p-4 rounded-sm border ${
              event.severity === "critical" ? "border-ember/30 bg-ember-tint" :
              event.severity === "warning" ? "border-amber-500/30 bg-ember-text/5" :
              "border-line bg-panel"
            }`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {event.type === "drift_detected" && <AlertTriangle size={16} className="text-ember-text" />}
                  {event.type === "rollback_triggered" && <RotateCcw size={16} className="text-ember" />}
                  {event.type === "recovered" && <CheckCircle size={16} className="text-healthy" />}
                  {event.type === "acknowledged" && <Clock size={16} className="text-muted" />}
                  <span className="text-body-strong text-ink">{event.endpoint}</span>
                </div>
                <span className="text-body-small text-muted">{event.timestamp}</span>
              </div>
              <p className="text-body text-ink mb-2">{event.message}</p>
              <div className="flex items-center gap-4 text-body-small text-muted">
                <span>Score: {event.score}%</span>
                <span>Gate: {event.gate}%</span>
                {event.deployment && (
                  <span>Deployment: {event.deployment.name}</span>
                )}
                {event.resolvedAt && (
                  <span className="text-healthy">Resolved {event.resolvedAt}{event.resolvedBy ? ` by ${event.resolvedBy}` : ""}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <ModalFooter onCancel={() => setShowAlertHistory(false)}>
          <Button variant="secondary" icon={Download}>
            Export history
          </Button>
          <Button variant="primary" onClick={() => setShowAlertHistory(false)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
