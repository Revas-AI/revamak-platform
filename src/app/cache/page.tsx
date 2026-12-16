"use client";

import { useState } from "react";
import { Zap, Settings, Trash2, RefreshCw, Search, Eye, TrendingUp, AlertTriangle, CheckCircle, XCircle, Flame, Filter, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, StatGrid, Toggle, Modal, ModalFooter } from "@/components/ui";
import {
  cacheStats,
  cacheHitSeries,
  cacheConfig,
  topCachedQueries,
  cacheByEndpoint,
  thresholdImpact,
  semanticMatches,
  cacheEntries,
  availableEndpoints,
  type SemanticMatch,
  type CacheEntry
} from "@/lib/mock";

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function HitRateBar({ rate }: { rate: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-panel rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-healthy"
          style={{ width: `${rate}%` }}
        />
      </div>
      <span className="text-number-small text-muted">{rate}%</span>
    </div>
  );
}

function SimilarityBadge({ score, threshold }: { score: number; threshold: number }) {
  const isAbove = score >= threshold;
  return (
    <span className={`px-2 py-0.5 rounded text-body-small font-medium ${isAbove ? "bg-healthy-tint text-healthy" : "bg-ember-tint text-ember-text"}`}>
      {(score * 100).toFixed(0)}%
    </span>
  );
}

export default function CachePage() {
  const [showSettings, setShowSettings] = useState(false);
  const [showExplorer, setShowExplorer] = useState(false);
  const [showInvalidate, setShowInvalidate] = useState(false);
  const [showWarmup, setShowWarmup] = useState(false);
  const [cacheEnabled, setCacheEnabled] = useState(cacheConfig.enabled);
  const [similarityThreshold, setSimilarityThreshold] = useState(cacheConfig.similarityThreshold);
  const [previewThreshold, setPreviewThreshold] = useState(cacheConfig.similarityThreshold);
  const [ttlSeconds, setTtlSeconds] = useState(cacheConfig.defaultTtlSeconds);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "explorer" | "entries">("overview");

  const filteredQueries = topCachedQueries.filter(q =>
    q.query.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate max hits + misses for chart scaling
  const maxTotal = Math.max(...cacheHitSeries.map(d => d.hits + d.misses));

  // Find current and preview threshold impact
  const currentImpact = thresholdImpact.find(t => t.threshold === similarityThreshold) || thresholdImpact[3];
  const previewImpactData = thresholdImpact.find(t => t.threshold === previewThreshold) || thresholdImpact[3];

  const toggleEntrySelection = (id: string) => {
    setSelectedEntries(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const selectAllEntries = () => {
    if (selectedEntries.length === cacheEntries.length) {
      setSelectedEntries([]);
    } else {
      setSelectedEntries(cacheEntries.map(e => e.id));
    }
  };

  return (
    <AppShell
      section="OPERATE"
      title="Semantic Cache"
      action={{ label: "Settings", icon: Settings, onClick: () => setShowSettings(true) }}
    >
      <div className="space-y-6">
        {/* Stats row */}
        <StatGrid stats={cacheStats} />

        {/* Tab navigation */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === "overview" ? "primary" : "secondary"}
            size="small"
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </Button>
          <Button
            variant={activeTab === "explorer" ? "primary" : "secondary"}
            size="small"
            icon={Eye}
            onClick={() => setActiveTab("explorer")}
          >
            Similarity Explorer
          </Button>
          <Button
            variant={activeTab === "entries" ? "primary" : "secondary"}
            size="small"
            icon={Filter}
            onClick={() => setActiveTab("entries")}
          >
            Cache Entries
          </Button>
        </div>

        {activeTab === "overview" && (
          <>
            {/* Hit rate chart + Config summary */}
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 xl:gap-6">
              {/* Hit rate chart */}
              <Card>
                <SectionHeader
                  title="Cache hit rate · Last 24h"
                  subtitle="Hits vs misses by hour"
                />
                <div className="h-64 flex items-end gap-1 px-4 pb-4">
                  {cacheHitSeries.map((hour) => {
                    const total = hour.hits + hour.misses;
                    const heightPct = (total / maxTotal) * 100;
                    const hitPct = (hour.hits / total) * 100;

                    return (
                      <div key={hour.hour} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full rounded-t-sm overflow-hidden flex flex-col"
                          style={{ height: `${heightPct}%` }}
                        >
                          <div
                            className="w-full bg-panel"
                            style={{ height: `${100 - hitPct}%` }}
                          />
                          <div
                            className="w-full bg-healthy"
                            style={{ height: `${hitPct}%` }}
                          />
                        </div>
                        <span className="text-body-small text-muted truncate w-full text-center">
                          {hour.hour.split(":")[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-center gap-6 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-healthy" />
                    <span className="text-body-small text-muted">Hits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-panel" />
                    <span className="text-body-small text-muted">Misses</span>
                  </div>
                </div>
              </Card>

              {/* Configuration summary */}
              <Card>
                <SectionHeader
                  title="Configuration"
                  subtitle="Current cache settings"
                  trailing={
                    <Badge tone={cacheEnabled ? "healthy" : "neutral"}>
                      {cacheEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  }
                />
                <ListRowGroup>
                  <ListRow
                    title="Similarity threshold"
                    meta="Minimum semantic match score"
                    trailing={<span className="text-number-medium text-ink">{(similarityThreshold * 100).toFixed(0)}%</span>}
                  />
                  <ListRow
                    title="Default TTL"
                    meta="Time to live for cached entries"
                    trailing={<span className="text-number-medium text-ink">{ttlSeconds / 60} min</span>}
                  />
                  <ListRow
                    title="Max entries"
                    meta="Cache capacity limit"
                    trailing={<span className="text-number-medium text-ink">{formatNumber(cacheConfig.maxEntries)}</span>}
                  />
                  <ListRow
                    title="Storage used"
                    meta="142MB of 500MB allocated"
                    trailing={<HitRateBar rate={28} />}
                  />
                </ListRowGroup>
                <div className="p-4 border-t border-line">
                  <p className="text-label-mono text-muted mb-2">EXCLUDED PATTERNS</p>
                  <div className="flex flex-wrap gap-2">
                    {cacheConfig.excludePatterns.map((pattern) => (
                      <span key={pattern} className="px-2 py-1 bg-panel rounded text-body-small text-muted">
                        {pattern}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            {/* Threshold Impact Preview */}
            <Card>
              <SectionHeader
                title="Threshold Impact Simulator"
                subtitle="Preview how changing similarity threshold affects cache performance"
              />
              <div className="p-4">
                <div className="mb-6">
                  <label className="text-body-small text-muted block mb-2">
                    Preview threshold: <span className="text-ink font-medium">{(previewThreshold * 100).toFixed(0)}%</span>
                    {previewThreshold !== similarityThreshold && (
                      <span className="text-amber-600 ml-2">(current: {(similarityThreshold * 100).toFixed(0)}%)</span>
                    )}
                  </label>
                  <input
                    type="range"
                    min={0.80}
                    max={0.98}
                    step={0.01}
                    value={previewThreshold}
                    onChange={(e) => setPreviewThreshold(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 bg-panel rounded-sm text-center">
                    <p className="text-number-large text-ink">{previewImpactData.hitRate}%</p>
                    <p className="text-body-small text-muted">Hit Rate</p>
                    {previewThreshold !== similarityThreshold && (
                      <p className={`text-body-small ${previewImpactData.hitRate > currentImpact.hitRate ? "text-healthy" : "text-ember"}`}>
                        {previewImpactData.hitRate > currentImpact.hitRate ? "+" : ""}{previewImpactData.hitRate - currentImpact.hitRate}%
                      </p>
                    )}
                  </div>
                  <div className="p-4 bg-panel rounded-sm text-center">
                    <p className="text-number-large text-ink">${formatNumber(previewImpactData.savings)}</p>
                    <p className="text-body-small text-muted">Monthly Savings</p>
                    {previewThreshold !== similarityThreshold && (
                      <p className={`text-body-small ${previewImpactData.savings > currentImpact.savings ? "text-healthy" : "text-ember"}`}>
                        {previewImpactData.savings > currentImpact.savings ? "+" : ""}${formatNumber(previewImpactData.savings - currentImpact.savings)}
                      </p>
                    )}
                  </div>
                  <div className="p-4 bg-panel rounded-sm text-center">
                    <p className="text-number-large text-ink">{previewImpactData.falsePositives}%</p>
                    <p className="text-body-small text-muted">False Positive Risk</p>
                    {previewThreshold !== similarityThreshold && (
                      <p className={`text-body-small ${previewImpactData.falsePositives < currentImpact.falsePositives ? "text-healthy" : "text-ember"}`}>
                        {previewImpactData.falsePositives < currentImpact.falsePositives ? "" : "+"}{(previewImpactData.falsePositives - currentImpact.falsePositives).toFixed(1)}%
                      </p>
                    )}
                  </div>
                  <div className="p-4 bg-panel rounded-sm flex flex-col justify-center">
                    {previewThreshold !== similarityThreshold ? (
                      <Button
                        variant="primary"
                        fullWidth
                        onClick={() => {
                          setSimilarityThreshold(previewThreshold);
                        }}
                      >
                        Apply {(previewThreshold * 100).toFixed(0)}%
                      </Button>
                    ) : (
                      <p className="text-body-small text-muted text-center">Current setting</p>
                    )}
                  </div>
                </div>

                {previewImpactData.falsePositives > 5 && (
                  <div className="mt-4 p-3 bg-ember-tint border border-ember/20 rounded-sm flex items-start gap-2">
                    <AlertTriangle size={16} className="text-ember-text mt-0.5" />
                    <div>
                      <p className="text-body-strong text-ember-text">High false positive risk</p>
                      <p className="text-body-small text-muted">Lower thresholds may serve incorrect cached responses. Consider testing in staging first.</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Quick actions */}
            <div className="grid grid-cols-3 gap-4">
              <Card onClick={() => setShowExplorer(true)} className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-panel">
                    <Eye size={20} className="text-muted" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Similarity Explorer</p>
                    <p className="text-body-small text-muted">See how queries match cached entries</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>

              <Card onClick={() => setShowInvalidate(true)} className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-ember/10">
                    <Trash2 size={20} className="text-ember" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Bulk Invalidate</p>
                    <p className="text-body-small text-muted">Clear cache by pattern or endpoint</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>

              <Card onClick={() => setShowWarmup(true)} className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-ember-tint">
                    <Flame size={20} className="text-ember-text" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Cache Warmup</p>
                    <p className="text-body-small text-muted">Pre-populate with common queries</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>
            </div>

            {/* Cache by endpoint */}
            <Card>
              <SectionHeader
                title="Cache by endpoint"
                subtitle="Hit rate and savings per deployment"
              />
              <DataTable
                columns={[
                  { key: "endpoint", header: "Endpoint", className: "w-1/4" },
                  { key: "hitRate", header: "Hit rate", render: (item: typeof cacheByEndpoint[0]) => <HitRateBar rate={item.hitRate} /> },
                  { key: "entries", header: "Entries", render: (item: typeof cacheByEndpoint[0]) => formatNumber(item.entries) },
                  { key: "savings", header: "Cost saved", render: (item: typeof cacheByEndpoint[0]) => `$${formatNumber(item.savings)}` },
                  {
                    key: "action",
                    header: "",
                    className: "w-24",
                    render: () => (
                      <Button variant="secondary" size="small" icon={RefreshCw}>
                        Clear
                      </Button>
                    )
                  },
                ]}
                data={cacheByEndpoint}
                keyField="endpoint"
              />
            </Card>
          </>
        )}

        {activeTab === "explorer" && (
          <Card>
            <SectionHeader
              title="Semantic Similarity Explorer"
              subtitle="See how incoming queries match against cached entries"
            />
            <div className="p-4 border-b border-line bg-panel/50">
              <p className="text-body-small text-muted mb-2">
                Current threshold: <span className="text-ink font-medium">{(similarityThreshold * 100).toFixed(0)}%</span> —
                Queries above this threshold will be served from cache
              </p>
            </div>
            <DataTable
              keyField="originalQuery"
              columns={[
                {
                  key: "originalQuery",
                  header: "Incoming Query",
                  className: "w-1/3",
                  render: (row: SemanticMatch) => (
                    <span className="text-body text-ink">{row.originalQuery}</span>
                  )
                },
                {
                  key: "cachedQuery",
                  header: "Matched Cache Entry",
                  className: "w-1/3",
                  render: (row: SemanticMatch) => (
                    <span className="text-body-small text-muted">{row.cachedQuery}</span>
                  )
                },
                {
                  key: "similarity",
                  header: "Similarity",
                  className: "w-24",
                  render: (row: SemanticMatch) => (
                    <SimilarityBadge score={row.similarity} threshold={similarityThreshold} />
                  )
                },
                {
                  key: "wasServed",
                  header: "Cache Hit",
                  className: "w-24",
                  render: (row: SemanticMatch) => (
                    row.wasServed ? (
                      <div className="flex items-center gap-1 text-healthy">
                        <CheckCircle size={14} />
                        <span className="text-body-small">Yes</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted">
                        <XCircle size={14} />
                        <span className="text-body-small">No</span>
                      </div>
                    )
                  )
                },
                {
                  key: "tokens",
                  header: "Tokens Saved",
                  className: "w-28 text-right",
                  render: (row: SemanticMatch) => (
                    <span className={`text-number-medium ${row.wasServed ? "text-healthy" : "text-muted"}`}>
                      {row.wasServed ? formatNumber(row.tokens) : "—"}
                    </span>
                  )
                }
              ]}
              data={semanticMatches}
            />
            <div className="p-4 border-t border-line">
              <p className="text-body-small text-muted">
                <span className="text-healthy">●</span> {semanticMatches.filter(m => m.wasServed).length} queries served from cache ·
                <span className="text-muted ml-2">●</span> {semanticMatches.filter(m => !m.wasServed).length} queries below threshold (required fresh response)
              </p>
            </div>
          </Card>
        )}

        {activeTab === "entries" && (
          <Card>
            <SectionHeader
              title="Cache Entries"
              subtitle={`${selectedEntries.length > 0 ? `${selectedEntries.length} selected · ` : ""}${cacheEntries.length} total entries`}
              trailing={
                selectedEntries.length > 0 && (
                  <Button variant="ember" size="small" icon={Trash2} onClick={() => setSelectedEntries([])}>
                    Invalidate selected
                  </Button>
                )
              }
            />
            <div className="border-b border-line">
              <div className="flex items-center gap-4 px-4 py-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedEntries.length === cacheEntries.length}
                    onChange={selectAllEntries}
                    className="rounded"
                  />
                  <span className="text-body-small text-muted">Select all</span>
                </label>
                <div className="flex-1" />
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter entries..."
                    className="h-8 pl-9 pr-3 bg-card border border-line rounded-sm text-body-small text-ink w-48"
                  />
                </div>
              </div>
            </div>
            <DataTable
              keyField="id"
              columns={[
                {
                  key: "select",
                  header: "",
                  className: "w-10",
                  render: (row: CacheEntry) => (
                    <input
                      type="checkbox"
                      checked={selectedEntries.includes(row.id)}
                      onChange={() => toggleEntrySelection(row.id)}
                      className="rounded"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )
                },
                {
                  key: "query",
                  header: "Query",
                  render: (row: CacheEntry) => (
                    <span className="text-body text-ink">{row.query}</span>
                  )
                },
                {
                  key: "endpoint",
                  header: "Endpoint",
                  className: "w-36",
                  render: (row: CacheEntry) => (
                    <span className="text-body-small text-muted">{row.endpoint}</span>
                  )
                },
                {
                  key: "hits",
                  header: "Hits",
                  className: "w-20 text-right",
                  render: (row: CacheEntry) => (
                    <span className="text-number-medium text-ink">{formatNumber(row.hits)}</span>
                  )
                },
                {
                  key: "age",
                  header: "Age",
                  className: "w-24",
                  render: (row: CacheEntry) => (
                    <span className="text-body-small text-muted">{row.age}</span>
                  )
                },
                {
                  key: "size",
                  header: "Size",
                  className: "w-20 text-right",
                  render: (row: CacheEntry) => (
                    <span className="text-body-small text-muted">{row.size}</span>
                  )
                },
                {
                  key: "action",
                  header: "",
                  className: "w-20 text-right",
                  render: (row: CacheEntry) => (
                    <Button variant="secondary" size="small" icon={Trash2} onClick={() => {}} />
                  )
                }
              ]}
              data={cacheEntries.filter(e =>
                searchQuery === "" || e.query.toLowerCase().includes(searchQuery.toLowerCase())
              )}
            />
          </Card>
        )}
      </div>

      {/* Settings Modal */}
      <Modal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        title="Cache settings"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between py-3 border-b border-line">
            <div>
              <p className="text-body-strong text-ink">Enable caching</p>
              <p className="text-body-small text-muted">
                Cache similar queries to reduce latency and cost
              </p>
            </div>
            <Toggle checked={cacheEnabled} onChange={setCacheEnabled} />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">
              Similarity threshold ({(similarityThreshold * 100).toFixed(0)}%)
            </label>
            <input
              type="range"
              min={0.8}
              max={0.99}
              step={0.01}
              value={similarityThreshold}
              onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-body-small text-muted mt-1">
              Higher values = stricter matching, fewer cache hits
            </p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Default TTL (minutes)</label>
            <input
              type="number"
              value={ttlSeconds / 60}
              onChange={(e) => setTtlSeconds(parseInt(e.target.value) * 60)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Exclude patterns</label>
            <div className="flex flex-wrap gap-2 p-3 bg-panel rounded-sm">
              {cacheConfig.excludePatterns.map((pattern) => (
                <span key={pattern} className="px-2 py-1 bg-card border border-line rounded text-body-small text-ink flex items-center gap-1">
                  {pattern}
                  <button className="text-muted hover:text-ember-text">×</button>
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 bg-ember-tint border border-ember/20 rounded-sm">
            <div className="flex items-center gap-2 mb-1">
              <Trash2 size={16} className="text-ember-text" />
              <span className="text-body-strong text-ember-text">Clear entire cache</span>
            </div>
            <p className="text-body-small text-muted mb-2">
              This will invalidate all {formatNumber(84200)} cached entries
            </p>
            <Button variant="ember">Clear cache</Button>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowSettings(false)}>
          <Button variant="primary" onClick={() => setShowSettings(false)}>
            Save settings
          </Button>
        </ModalFooter>
      </Modal>

      {/* Similarity Explorer Modal */}
      <Modal
        open={showExplorer}
        onClose={() => setShowExplorer(false)}
        title="Similarity Explorer"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Enter a query to see how it would match against existing cache entries.
          </p>
          <div>
            <label className="text-body-small text-muted block mb-2">Test query</label>
            <input
              type="text"
              placeholder="e.g., What time do you open?"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
          <Button variant="primary" icon={Search}>Find matches</Button>

          <div className="border-t border-line pt-4">
            <p className="text-label-mono text-muted mb-3">POTENTIAL MATCHES</p>
            <div className="space-y-2">
              {topCachedQueries.slice(0, 3).map((q, i) => (
                <div key={i} className="p-3 bg-panel rounded-sm flex items-center justify-between">
                  <div>
                    <p className="text-body text-ink">{q.query}</p>
                    <p className="text-body-small text-muted">{formatNumber(q.hits)} hits</p>
                  </div>
                  <SimilarityBadge score={0.95 - i * 0.05} threshold={similarityThreshold} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowExplorer(false)}>
          <Button variant="secondary" onClick={() => setShowExplorer(false)}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* Bulk Invalidate Modal */}
      <Modal
        open={showInvalidate}
        onClose={() => setShowInvalidate(false)}
        title="Bulk Invalidate"
      >
        <div className="space-y-6">
          <div>
            <p className="text-label-mono text-muted mb-3">INVALIDATE BY ENDPOINT</p>
            <div className="space-y-2">
              {availableEndpoints.slice(0, 4).map(ep => (
                <label key={ep} className="flex items-center justify-between p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" className="rounded" />
                    <span className="text-body text-ink">{ep}</span>
                  </div>
                  <span className="text-body-small text-muted">
                    {formatNumber(cacheByEndpoint.find(c => c.endpoint === ep)?.entries || 0)} entries
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-3">INVALIDATE BY PATTERN</p>
            <input
              type="text"
              placeholder="e.g., password, return policy"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
            <p className="text-body-small text-muted mt-1">Comma-separated patterns to match against queries</p>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-3">INVALIDATE BY AGE</p>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Don't filter by age</option>
              <option value="1h">Older than 1 hour</option>
              <option value="6h">Older than 6 hours</option>
              <option value="24h">Older than 24 hours</option>
              <option value="7d">Older than 7 days</option>
            </select>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowInvalidate(false)}>
          <Button variant="ember" icon={Trash2} onClick={() => setShowInvalidate(false)}>
            Invalidate matching
          </Button>
        </ModalFooter>
      </Modal>

      {/* Cache Warmup Modal */}
      <Modal
        open={showWarmup}
        onClose={() => setShowWarmup(false)}
        title="Cache Warmup"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Pre-populate the cache with responses to common queries. This reduces latency for frequently asked questions.
          </p>

          <div>
            <p className="text-label-mono text-muted mb-3">SELECT ENDPOINT</p>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select endpoint...</option>
              {availableEndpoints.map(ep => (
                <option key={ep} value={ep}>{ep}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-3">WARMUP SOURCE</p>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="warmupSource" defaultChecked />
                <div>
                  <p className="text-body text-ink">Top queries from analytics</p>
                  <p className="text-body-small text-muted">Use most common queries from last 30 days</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="warmupSource" />
                <div>
                  <p className="text-body text-ink">Upload query list</p>
                  <p className="text-body-small text-muted">Provide a CSV of queries to cache</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="warmupSource" />
                <div>
                  <p className="text-body text-ink">From golden dataset</p>
                  <p className="text-body-small text-muted">Use queries from evaluation datasets</p>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Number of queries to warm</label>
            <input
              type="number"
              defaultValue={100}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div className="p-3 bg-panel rounded-sm">
            <p className="text-body-small text-muted">
              Estimated cost: <span className="text-ink font-medium">$12.50</span> ·
              Estimated time: <span className="text-ink font-medium">~5 minutes</span>
            </p>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowWarmup(false)}>
          <Button variant="primary" icon={Flame} onClick={() => setShowWarmup(false)}>
            Start warmup
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
