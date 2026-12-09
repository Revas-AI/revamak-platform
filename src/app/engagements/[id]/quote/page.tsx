"use client";

import { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { FileText, Check, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Toggle } from "@/components/ui";
import { engagements, ashantiQuote, recipes, type QuoteOption } from "@/lib/mock";

function QuotePageLoading() {
  return (
    <AppShell section="FDE · QUOTE" title="Loading...">
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
        <Card className="lg:sticky lg:top-6 lg:self-start">
          <div className="h-8 w-32 bg-panel rounded animate-pulse mb-4" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-panel rounded animate-pulse" />
            ))}
          </div>
        </Card>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <div className="h-24 bg-panel rounded animate-pulse" />
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function QuotePageContent() {
  const params = useParams();
  const router = useRouter();
  const engagementId = params.id as string;

  const engagement = engagements.find(e => e.id === engagementId) || engagements[2]; // Default to Ashanti for demo

  // Form state
  const [model, setModel] = useState("");
  const [useRecipe, setUseRecipe] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState("");
  const [requestsPerDay, setRequestsPerDay] = useState("10000");
  const [peakFactor, setPeakFactor] = useState("3");
  const [avgInputTokens, setAvgInputTokens] = useState("500");
  const [avgOutputTokens, setAvgOutputTokens] = useState("100");
  const [latencyTarget, setLatencyTarget] = useState("400");
  const [regions, setRegions] = useState<string[]>(["eu-west"]);
  const [runOnPool, setRunOnPool] = useState(true);
  const [runOnClientEnv, setRunOnClientEnv] = useState(false);
  const [markupPct, setMarkupPct] = useState("40");
  const [setupFee, setSetupFee] = useState("");
  const [monthlyRetainer, setMonthlyRetainer] = useState("");

  // Results state
  const [showResults, setShowResults] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);

  const quote = ashantiQuote;

  const handleEstimate = async () => {
    setIsEstimating(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsEstimating(false);
    setShowResults(true);
  };

  const formatMoney = (micros: number) => {
    return `$${(micros / 1_000_000).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const formatPricePer1k = (micros: number) => {
    return `$${(micros / 1_000_000).toFixed(2)}`;
  };

  return (
    <AppShell
      section="FDE · QUOTE"
      title={`Quote for ${engagement.clientName}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
        {/* Left: Form */}
        <Card className="lg:sticky lg:top-6 lg:self-start">
          <SectionHeader title="Cost estimate" />

          <div className="space-y-4">
            {/* Model section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-body-small text-muted">Model</label>
                <label className="flex items-center gap-2 text-body-small">
                  <input
                    type="checkbox"
                    checked={useRecipe}
                    onChange={(e) => setUseRecipe(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-muted">Use a recipe</span>
                </label>
              </div>

              {useRecipe ? (
                <select
                  value={selectedRecipe}
                  onChange={(e) => setSelectedRecipe(e.target.value)}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="">Select recipe...</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g., meta-llama/Llama-3.1-8B"
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                />
              )}

              {useRecipe && selectedRecipe && (
                <div className="mt-2">
                  <Badge tone="healthy">Evidence: 3 benchmarks</Badge>
                </div>
              )}
            </div>

            {/* Traffic section */}
            <div className="pt-4 border-t border-line">
              <label className="text-body-small text-muted block mb-2">Traffic</label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-body-small text-muted block mb-1">Requests/day</label>
                  <input
                    type="text"
                    value={requestsPerDay}
                    onChange={(e) => setRequestsPerDay(e.target.value)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Peak factor</label>
                  <input
                    type="text"
                    value={peakFactor}
                    onChange={(e) => setPeakFactor(e.target.value)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Avg input tokens</label>
                  <input
                    type="text"
                    value={avgInputTokens}
                    onChange={(e) => setAvgInputTokens(e.target.value)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Avg output tokens</label>
                  <input
                    type="text"
                    value={avgOutputTokens}
                    onChange={(e) => setAvgOutputTokens(e.target.value)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
              </div>
            </div>

            {/* Latency target */}
            <div>
              <label className="text-body-small text-muted block mb-1">Latency target (p95 ms)</label>
              <input
                type="text"
                value={latencyTarget}
                onChange={(e) => setLatencyTarget(e.target.value)}
                placeholder="Optional"
                className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>

            {/* Where it runs */}
            <div className="pt-4 border-t border-line">
              <label className="text-body-small text-muted block mb-2">Where it runs</label>

              <div className="space-y-2">
                <label className="flex items-center gap-3 p-2 rounded-sm hover:bg-panel cursor-pointer">
                  <input
                    type="checkbox"
                    checked={runOnPool}
                    onChange={(e) => setRunOnPool(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-body text-ink">Revamak shared pool</span>
                </label>
                <label className="flex items-center gap-3 p-2 rounded-sm hover:bg-panel cursor-pointer">
                  <input
                    type="checkbox"
                    checked={runOnClientEnv}
                    onChange={(e) => setRunOnClientEnv(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-body text-ink">Client environment</span>
                </label>
              </div>
            </div>

            {/* Pricing */}
            <div className="pt-4 border-t border-line">
              <label className="text-body-small text-muted block mb-2">Pricing</label>

              <div className="space-y-3">
                <div>
                  <label className="text-body-small text-muted block mb-1">Markup %</label>
                  <input
                    type="text"
                    value={markupPct}
                    onChange={(e) => setMarkupPct(e.target.value)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Setup fee (optional)</label>
                  <input
                    type="text"
                    value={setupFee}
                    onChange={(e) => setSetupFee(e.target.value)}
                    placeholder="$0"
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Monthly retainer (optional)</label>
                  <input
                    type="text"
                    value={monthlyRetainer}
                    onChange={(e) => setMonthlyRetainer(e.target.value)}
                    placeholder="$0"
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleEstimate}
              disabled={isEstimating}
            >
              {isEstimating ? "Estimating..." : "Estimate"}
            </Button>
          </div>
        </Card>

        {/* Right: Results */}
        <div className="space-y-4">
          {!showResults ? (
            <Card className="min-h-[400px] flex items-center justify-center">
              <div className="text-center">
                <FileText size={48} className="mx-auto text-muted mb-4" />
                <p className="text-body text-muted">Fill in the form and click Estimate to see pricing options</p>
              </div>
            </Card>
          ) : (
            <>
              <p className="text-body text-muted">
                Options sorted by price per 1k requests. Latency target: {latencyTarget} ms
              </p>

              {quote.options.map((option, index) => (
                <Card
                  key={index}
                  className={option.missesTarget ? "opacity-60" : option.recommended ? "ring-2 ring-ember" : ""}
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="text-body-strong text-ink">{option.label}</p>
                        {option.recommended && <Badge tone="promoted">Recommended</Badge>}
                        <Badge tone={option.confidence === "measured" ? "healthy" : "neutral"}>
                          {option.confidence === "measured" ? "Measured" : "Estimated"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-4 text-body-small">
                        <div>
                          <span className="text-muted">Replicas: </span>
                          <span className="text-ink">{option.replicas}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-muted">p95: </span>
                          <span className={option.missesTarget ? "text-ember-text" : "text-ink"}>
                            {option.p95LatencyMs} ms
                          </span>
                          {option.missesTarget && <AlertTriangle size={14} className="text-ember-text" />}
                        </div>
                        <div>
                          <span className="text-muted">Per 1k: </span>
                          <span className="text-ink">{formatPricePer1k(option.pricePer1kRequestsMicros)}</span>
                        </div>
                      </div>

                      {option.missesTarget && (
                        <p className="text-body-small text-ember-text mt-2">
                          Misses p95 target ({option.p95LatencyMs} ms &gt; {latencyTarget} ms)
                        </p>
                      )}

                      {/* Internal-only: cost and margin */}
                      <div className="mt-3 pt-3 border-t border-line flex gap-6 text-body-small text-muted">
                        <div>GPU cost: {formatMoney(option.gpuCostMonthMicros)}/mo</div>
                        <div>Margin: {formatMoney(option.marginMonthMicros)}/mo ({Math.round((option.marginMonthMicros / option.priceMonthMicros) * 100)}%)</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-heading-section text-ink">{formatMoney(option.priceMonthMicros)}</p>
                      <p className="text-body-small text-muted">per month</p>
                    </div>
                  </div>
                </Card>
              ))}

              <div className="flex gap-3">
                <Button
                  variant="primary"
                  onClick={() => router.push(`/engagements/${engagementId}/reports/new?kind=quote`)}
                >
                  Create quote document
                </Button>
                <Button variant="secondary">
                  Save to engagement
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function QuotePage() {
  return (
    <Suspense fallback={<QuotePageLoading />}>
      <QuotePageContent />
    </Suspense>
  );
}
