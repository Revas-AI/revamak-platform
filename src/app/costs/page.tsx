"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, AlertTriangle, Download, Settings, ChevronDown, FileText, Calendar, Search as SearchIcon, Rocket, ExternalLink, Undo2, Clock, User, GitBranch, Server, CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, Modal, ModalFooter, Toggle } from "@/components/ui";
import {
  costByTeam,
  costByProduct,
  costByCustomer,
  costByModelBreakdown,
  costByEndpoint,
  costTrend,
  costAnomalies,
  costByModel,
  type CostCenter
} from "@/lib/mock";

const groupByOptions = [
  { value: "team", label: "Team" },
  { value: "product", label: "Product" },
  { value: "customer", label: "Customer" },
  { value: "model", label: "Model" },
  { value: "endpoint", label: "Endpoint" },
];

const periodOptions = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "custom", label: "Custom range" },
];

const compareOptions = [
  { value: "last_period", label: "Previous period" },
  { value: "last_month", label: "Last month" },
  { value: "last_quarter", label: "Last quarter" },
  { value: "last_year", label: "Last year" },
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

function formatNumber(num: number): string {
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + "B";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function Select({ value, options, onChange, className = "" }: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 pl-3 pr-8 bg-card border border-line rounded-sm text-body text-ink appearance-none cursor-pointer hover:bg-panel"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
    </div>
  );
}

function BudgetBar({ spend, budget, showLabel = true }: { spend: number; budget: number; showLabel?: boolean }) {
  const pct = Math.min((spend / budget) * 100, 100);
  const isOver = spend > budget;

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-panel rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${isOver ? "bg-ember" : pct > 80 ? "bg-ember-text" : "bg-healthy"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className={`text-number-small ${isOver ? "text-ember-text" : "text-muted"}`}>
          {Math.round((spend / budget) * 100)}%
          {isOver && <span className="ml-1">⚠️</span>}
        </span>
      )}
    </div>
  );
}

export default function CostsPage() {
  const [groupBy, setGroupBy] = useState("team");
  const [period, setPeriod] = useState("month");
  const [compareWith, setCompareWith] = useState("last_period");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [dismissedAnomalies, setDismissedAnomalies] = useState<string[]>([]);
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [investigatingAnomaly, setInvestigatingAnomaly] = useState<typeof costAnomalies[0] | null>(null);
  const [selectedModel, setSelectedModel] = useState<typeof costByModel[0] | null>(null);
  const [highlightedRow, setHighlightedRow] = useState<string | null>(null);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);
  const [rollbackComplete, setRollbackComplete] = useState(false);

  // Budget modal state
  const [budgetAmount, setBudgetAmount] = useState("75000");
  const [alertThreshold, setAlertThreshold] = useState("80");
  const [hardLimit, setHardLimit] = useState(false);

  const getActiveData = (): CostCenter[] => {
    switch (groupBy) {
      case "team": return costByTeam;
      case "product": return costByProduct;
      case "customer": return costByCustomer;
      case "model": return costByModelBreakdown;
      case "endpoint": return costByEndpoint;
      default: return costByTeam;
    }
  };

  const activeData = getActiveData();
  const totalSpend = activeData.reduce((sum, item) => sum + item.spend, 0);
  const totalBudget = activeData.reduce((sum, item) => sum + item.budget, 0);
  const budgetPct = Math.round((totalSpend / totalBudget) * 100);
  const vsLastPeriod = -12; // mock

  const visibleAnomalies = costAnomalies.filter(a => !dismissedAnomalies.includes(a.id));

  const handleExport = (format: "csv" | "pdf") => {
    console.log(`Exporting as ${format}...`);
    setShowExportMenu(false);
  };

  const handleSetBudget = (item: CostCenter) => {
    setSelectedCostCenter(item);
    setBudgetAmount(item.budget.toString());
    setShowBudgetModal(true);
  };

  const handleSaveBudget = () => {
    console.log("Saving budget:", { costCenter: selectedCostCenter?.id, budget: budgetAmount, alertThreshold, hardLimit });
    setShowBudgetModal(false);
  };

  // Calculate stacked chart data
  const maxTotal = Math.max(...costTrend.map(d => d.mlPlatform + d.search + d.recommendations + d.experiments));

  return (
    <AppShell
      section="OPERATE"
      title="Cost Attribution"
    >
      <div className="space-y-6">
        {/* Main budget header */}
        <Card>
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex-1">
                <p className="text-label-mono text-muted mb-2">TOTAL SPEND THIS MONTH</p>
                <div className="flex items-baseline gap-3 mb-3">
                  <span className="text-number-xlarge text-ink">{formatCurrency(totalSpend)}</span>
                  <span className={`text-body flex items-center gap-1 ${vsLastPeriod < 0 ? "text-healthy" : "text-ember-text"}`}>
                    {vsLastPeriod < 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                    {vsLastPeriod}% vs last month
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-panel rounded-full overflow-hidden max-w-md">
                    <div
                      className={`h-full rounded-full transition-all ${budgetPct > 100 ? "bg-ember" : budgetPct > 80 ? "bg-ember-text" : "bg-healthy"}`}
                      style={{ width: `${Math.min(budgetPct, 100)}%` }}
                    />
                  </div>
                  <span className="text-body text-muted">
                    {budgetPct}% of {formatCurrency(totalBudget)} budget
                  </span>
                </div>
              </div>

              {/* Export dropdown */}
              <div className="relative">
                <Button
                  variant="secondary"
                  icon={Download}
                  onClick={() => setShowExportMenu(!showExportMenu)}
                >
                  Export
                  <ChevronDown size={14} className="ml-1" />
                </Button>
                {showExportMenu && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-line rounded-sm shadow-lg z-10">
                    <button
                      onClick={() => handleExport("csv")}
                      className="w-full px-4 py-2.5 text-left text-body text-ink hover:bg-panel flex items-center gap-2"
                    >
                      <FileText size={16} className="text-muted" />
                      Export as CSV
                    </button>
                    <button
                      onClick={() => handleExport("pdf")}
                      className="w-full px-4 py-2.5 text-left text-body text-ink hover:bg-panel flex items-center gap-2"
                    >
                      <FileText size={16} className="text-muted" />
                      Export as PDF
                    </button>
                    <div className="border-t border-line" />
                    <button
                      onClick={() => { setShowExportMenu(false); setShowScheduleModal(true); }}
                      className="w-full px-4 py-2.5 text-left text-body text-ink hover:bg-panel flex items-center gap-2"
                    >
                      <Calendar size={16} className="text-muted" />
                      Schedule report
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Filters row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-body-small text-muted">Group by:</span>
            <Select value={groupBy} options={groupByOptions} onChange={setGroupBy} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-body-small text-muted">Period:</span>
            <Select value={period} options={periodOptions} onChange={setPeriod} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-body-small text-muted">Compare:</span>
            <Select value={compareWith} options={compareOptions} onChange={setCompareWith} />
          </div>
        </div>

        {/* Anomaly alerts */}
        {visibleAnomalies.map((anomaly) => (
          <Card key={anomaly.id} variant="alert">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4" role="alert">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-ember-text flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-body-strong text-ember-text mb-1">
                    {anomaly.costCenter} team spend up {anomaly.increase}% since {anomaly.since}
                  </h3>
                  <p className="text-body text-ink">
                    Correlates with: {anomaly.correlation}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setDismissedAnomalies([...dismissedAnomalies, anomaly.id])}
                >
                  Dismiss
                </Button>
                <Button variant="ember" icon={SearchIcon} onClick={() => setInvestigatingAnomaly(anomaly)}>
                  Investigate
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {/* Stacked area chart */}
        <Card>
          <SectionHeader
            title="Spend over time"
            subtitle={`Daily breakdown by ${groupBy}`}
          />
          <div className="p-4">
            {/* Y-axis labels + Chart */}
            <div className="flex">
              <div className="w-12 flex flex-col justify-between text-right pr-2 text-body-small text-muted py-1">
                <span>${Math.round(maxTotal / 1000)}K</span>
                <span>${Math.round(maxTotal / 2000)}K</span>
                <span>$0</span>
              </div>
              <div className="flex-1 h-48 flex items-end gap-0.5">
                {costTrend.map((day, i) => {
                  const total = day.mlPlatform + day.search + day.recommendations + day.experiments;
                  const heightPct = (total / maxTotal) * 100;

                  // Calculate individual stack heights
                  const mlPct = (day.mlPlatform / total) * heightPct;
                  const searchPct = (day.search / total) * heightPct;
                  const recsPct = (day.recommendations / total) * heightPct;
                  const expPct = (day.experiments / total) * heightPct;

                  return (
                    <div key={day.date} className="flex-1 flex flex-col justify-end" style={{ height: "100%" }}>
                      <div className="flex flex-col-reverse">
                        <div className="bg-healthy rounded-b-sm" style={{ height: `${mlPct * 1.92}px` }} />
                        <div className="bg-ember-text" style={{ height: `${searchPct * 1.92}px` }} />
                        <div className="bg-ember" style={{ height: `${recsPct * 1.92}px` }} />
                        <div className="bg-emerald-500 rounded-t-sm" style={{ height: `${expPct * 1.92}px` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* X-axis labels */}
            <div className="flex mt-2 ml-12">
              {costTrend.map((day, i) => (
                <div key={day.date} className="flex-1 text-center">
                  <span className="text-body-small text-muted">
                    {i % 3 === 0 ? day.date.split(" ")[1] : ""}
                  </span>
                </div>
              ))}
            </div>
            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-6 mt-4 pt-4 border-t border-line">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-healthy" />
                <span className="text-body-small text-muted">ML Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-ember-text" />
                <span className="text-body-small text-muted">Search</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-ember" />
                <span className="text-body-small text-muted">Recommendations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-body-small text-muted">Experiments</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Cost breakdown table */}
        <Card>
          <SectionHeader
            title="Cost breakdown"
            subtitle={`By ${groupBy} · ${periodOptions.find(p => p.value === period)?.label}`}
            trailing={
              <Button variant="secondary" icon={Settings} onClick={() => setShowBudgetModal(true)}>
                Manage budgets
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "name", header: groupBy.charAt(0).toUpperCase() + groupBy.slice(1), className: "w-1/4" },
                { key: "spend", header: "Spend", render: (item) => <span className="text-number">{formatCurrency(item.spend)}</span> },
                { key: "budget", header: "Budget", render: (item) => <span className="text-number text-muted">{formatCurrency(item.budget)}</span> },
                { key: "utilization", header: "Status", render: (item) => <BudgetBar spend={item.spend} budget={item.budget} /> },
                {
                  key: "change",
                  header: "vs Last",
                  render: (item) => (
                    <div className="flex items-center gap-1">
                      {item.change > 0 ? (
                        <TrendingUp size={14} className={item.change > 100 ? "text-ember-text" : "text-muted"} />
                      ) : (
                        <TrendingDown size={14} className="text-healthy" />
                      )}
                      <span className={`text-number ${
                        item.change > 100 ? "text-ember-text" : item.change > 0 ? "text-muted" : "text-healthy"
                      }`}>
                        {item.change > 0 ? "+" : ""}{item.change}%
                      </span>
                    </div>
                  )
                },
                { key: "requests", header: "Requests", render: (item) => <span className="text-number text-muted">{formatNumber(item.requests)}</span> },
                { key: "tokens", header: "Tokens", render: (item) => <span className="text-number text-muted">{formatNumber(item.tokens)}</span> },
                {
                  key: "action",
                  header: "",
                  className: "w-24",
                  render: (item) => (
                    <Button variant="secondary" size="small" onClick={() => handleSetBudget(item)}>
                      Set budget
                    </Button>
                  )
                },
              ]}
              data={activeData}
              keyField="id"
              highlightedKey={highlightedRow}
              footer={[
                <span key="label" className="text-body-strong">TOTAL</span>,
                <span key="spend" className="text-number-medium text-ink">{formatCurrency(totalSpend)}</span>,
                <span key="budget" className="text-number">{formatCurrency(totalBudget)}</span>,
                <Badge key="pct" tone={budgetPct > 100 ? "alert" : budgetPct > 80 ? "neutral" : "healthy"}>
                  {budgetPct}%
                </Badge>,
                <span key="change" className="text-healthy text-number flex items-center gap-1">
                  <TrendingDown size={14} />
                  {vsLastPeriod}%
                </span>,
                <span key="requests" className="text-number">{formatNumber(activeData.reduce((s, i) => s + i.requests, 0))}</span>,
                <span key="tokens" className="text-number">{formatNumber(activeData.reduce((s, i) => s + i.tokens, 0))}</span>,
                <span key="action"></span>,
              ]}
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {activeData.map((item) => (
                <ListRow
                  key={item.id}
                  title={item.name}
                  meta={`${formatCurrency(item.spend)} of ${formatCurrency(item.budget)}`}
                  trailing={
                    <div className="flex items-center gap-2">
                      <Badge tone={item.spend > item.budget ? "alert" : "healthy"}>
                        {Math.round((item.spend / item.budget) * 100)}%
                      </Badge>
                      <div className="flex items-center gap-1">
                        {item.change > 0 ? (
                          <TrendingUp size={12} className={item.change > 100 ? "text-ember-text" : "text-muted"} />
                        ) : (
                          <TrendingDown size={12} className="text-healthy" />
                        )}
                        <span className="text-body-small text-muted">
                          {item.change > 0 ? "+" : ""}{item.change}%
                        </span>
                      </div>
                    </div>
                  }
                  onClick={() => handleSetBudget(item)}
                />
              ))}
            </ListRowGroup>
            {/* Total row mobile */}
            <div className="border-t-2 border-line px-4 py-3 bg-panel">
              <div className="flex justify-between items-center">
                <span className="text-body-strong text-ink">TOTAL</span>
                <div className="text-right">
                  <span className="text-number-medium text-ink">{formatCurrency(totalSpend)}</span>
                  <span className="text-body-small text-muted ml-2">of {formatCurrency(totalBudget)}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Cost by model */}
        <Card>
          <SectionHeader
            title="Cost by model"
            subtitle="Which models are driving spend"
          />
          <ListRowGroup>
            {costByModel.map((item) => (
              <ListRow
                key={item.model}
                title={item.model}
                meta={`${formatNumber(item.requests)} requests · $${item.avgCost.toFixed(3)}/req`}
                trailing={
                  <span className="text-number-medium text-ink">
                    {formatCurrency(item.spend)}
                  </span>
                }
                onClick={() => setSelectedModel(item)}
              />
            ))}
          </ListRowGroup>
        </Card>
      </div>

      {/* Budget Management Modal */}
      <Modal
        open={showBudgetModal}
        onClose={() => setShowBudgetModal(false)}
        title={selectedCostCenter ? `Set budget · ${selectedCostCenter.name}` : "Manage budgets"}
      >
        <div className="space-y-6">
          {selectedCostCenter && (
            <Card className="bg-panel">
              <div className="p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Current spend</span>
                  <span className="text-number-medium text-ink">{formatCurrency(selectedCostCenter.spend)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Current budget</span>
                  <span className="text-number text-muted">{formatCurrency(selectedCostCenter.budget)}</span>
                </div>
              </div>
            </Card>
          )}

          <div>
            <label className="text-body-small text-muted block mb-2">Monthly budget ($)</label>
            <input
              type="number"
              value={budgetAmount}
              onChange={(e) => setBudgetAmount(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
            <p className="text-body-small text-muted mt-1">Budget resets on the 1st of each month</p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Alert threshold (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
            <p className="text-body-small text-muted mt-1">
              Send notification when spend reaches {alertThreshold}% of budget
            </p>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-line">
            <div>
              <p className="text-body-strong text-ink">Hard limit</p>
              <p className="text-body-small text-muted">
                Block requests when budget is exceeded
              </p>
            </div>
            <Toggle checked={hardLimit} onChange={setHardLimit} />
          </div>

          {hardLimit && (
            <div className="p-3 bg-ember-tint border border-ember/20 rounded-sm">
              <p className="text-body-small text-ember-text">
                Warning: Enabling hard limits will cause API requests to fail when the budget is exceeded.
                Consider using soft limits with alerts instead.
              </p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowBudgetModal(false)}>
          <Button variant="primary" onClick={handleSaveBudget}>
            Save budget
          </Button>
        </ModalFooter>
      </Modal>

      {/* Schedule Report Modal */}
      <Modal
        open={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule recurring report"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Report name</label>
            <input
              type="text"
              defaultValue="Weekly Cost Report"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Frequency</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (Monday)</option>
              <option value="monthly">Monthly (1st)</option>
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Format</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-ember" />
                <span className="text-body text-ink">PDF</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-ember" />
                <span className="text-body text-ink">CSV</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Recipients</label>
            <input
              type="text"
              placeholder="email@company.com, email2@company.com"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
            <p className="text-body-small text-muted mt-1">Comma-separated email addresses</p>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Include sections</label>
            <div className="space-y-2">
              {["Summary metrics", "Spend by team", "Spend by model", "Trend chart", "Anomalies"].map((section) => (
                <label key={section} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-ember" />
                  <span className="text-body text-ink">{section}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowScheduleModal(false)}>
          <Button variant="primary" icon={Calendar} onClick={() => setShowScheduleModal(false)}>
            Schedule report
          </Button>
        </ModalFooter>
      </Modal>

      {/* Anomaly Investigation Modal */}
      <Modal
        open={!!investigatingAnomaly}
        onClose={() => setInvestigatingAnomaly(null)}
        title={`Anomaly Investigation · ${investigatingAnomaly?.costCenter || ""}`}
      >
        {investigatingAnomaly && (
          <div className="space-y-6">
            {/* Summary header */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-panel">
                <div className="p-4 text-center">
                  <p className="text-label-mono text-muted mb-1">SPEND INCREASE</p>
                  <p className="text-number-large text-ember-text">+{investigatingAnomaly.increase}%</p>
                  <p className="text-body-small text-muted mt-1">$8,500 → $38,100</p>
                </div>
              </Card>
              <Card className="bg-panel">
                <div className="p-4 text-center">
                  <p className="text-label-mono text-muted mb-1">DURATION</p>
                  <p className="text-number-large text-ink">8 days</p>
                  <p className="text-body-small text-muted mt-1">Still ongoing</p>
                </div>
              </Card>
            </div>

            {/* Timeline */}
            <div>
              <p className="text-label-mono text-muted mb-3">TIMELINE</p>
              <div className="relative pl-6 space-y-4">
                <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-line" />

                <div className="relative">
                  <div className="absolute -left-4 w-3 h-3 rounded-full bg-ember border-2 border-card" />
                  <div className="flex items-center gap-2 text-body-small text-muted">
                    <Clock size={12} />
                    <span>{investigatingAnomaly.since}, 2:14 PM</span>
                  </div>
                  <p className="text-body text-ink mt-1">Anomaly detected - spend spike began</p>
                </div>

                <div className="relative">
                  <div className="absolute -left-4 w-3 h-3 rounded-full bg-healthy border-2 border-card" />
                  <div className="flex items-center gap-2 text-body-small text-muted">
                    <Clock size={12} />
                    <span>{investigatingAnomaly.since}, 2:12 PM</span>
                  </div>
                  <p className="text-body text-ink mt-1">enterprise-search v1.4.0 deployed</p>
                </div>

                <div className="relative">
                  <div className="absolute -left-4 w-3 h-3 rounded-full bg-panel border-2 border-line" />
                  <div className="flex items-center gap-2 text-body-small text-muted">
                    <Clock size={12} />
                    <span>{investigatingAnomaly.since}, 2:00 PM</span>
                  </div>
                  <p className="text-body text-muted mt-1">Normal spend levels</p>
                </div>
              </div>
            </div>

            {/* Correlated event */}
            <div>
              <p className="text-label-mono text-muted mb-3">CORRELATED EVENT</p>
              <Card className="bg-healthy/5 border-blue-500/20">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-healthy/10 flex items-center justify-center">
                      <Rocket size={20} className="text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-body-strong text-ink">enterprise-search v1.4.0 deployed</p>
                      <div className="flex items-center gap-4 mt-1 text-body-small text-muted">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {investigatingAnomaly.since} at 2:12 PM
                        </span>
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          alex@company.com
                        </span>
                      </div>
                      <button
                        onClick={() => setShowDeploymentModal(true)}
                        className="flex items-center gap-1 mt-2 text-body-small text-ember-text hover:underline"
                      >
                        <ExternalLink size={12} />
                        View deployment
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Top cost drivers */}
            <div>
              <p className="text-label-mono text-muted mb-3">TOP COST DRIVERS</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-panel rounded-sm">
                  <div>
                    <p className="text-body text-ink">GPT-4 API calls</p>
                    <p className="text-body-small text-muted">New embedding pipeline added</p>
                  </div>
                  <div className="text-right">
                    <p className="text-number text-ember-text">+520%</p>
                    <p className="text-body-small text-muted">$2,100 → $13,020</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-panel rounded-sm">
                  <div>
                    <p className="text-body text-ink">Token consumption</p>
                    <p className="text-body-small text-muted">Larger context windows</p>
                  </div>
                  <div className="text-right">
                    <p className="text-number text-ember-text">+380%</p>
                    <p className="text-body-small text-muted">45M → 216M tokens</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-panel rounded-sm">
                  <div>
                    <p className="text-body text-ink">Request volume</p>
                    <p className="text-body-small text-muted">New search re-ranking feature</p>
                  </div>
                  <div className="text-right">
                    <p className="text-number text-amber-500">+180%</p>
                    <p className="text-body-small text-muted">120K → 336K reqs</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mini spend chart */}
            <div>
              <p className="text-label-mono text-muted mb-3">SPEND TREND</p>
              <div className="h-20 flex items-end gap-1">
                {[850, 820, 880, 2100, 4200, 4800, 5100, 5400, 5200, 5300].map((val, i) => {
                  const max = 5400;
                  const isAnomaly = i >= 3;
                  return (
                    <div
                      key={i}
                      className={`flex-1 rounded-t-sm ${isAnomaly ? "bg-ember" : "bg-panel"}`}
                      style={{ height: `${(val / max) * 100}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mt-1 text-body-small text-muted">
                <span>Nov 28</span>
                <span className="text-ember-text">↑ Anomaly start</span>
                <span>Dec 7</span>
              </div>
            </div>

            {/* Recommendation */}
            <Card className="bg-ember-text/5 border-amber-500/20">
              <div className="p-4">
                <p className="text-body-strong text-ink mb-2">Recommended actions</p>
                <ul className="space-y-1 text-body text-muted">
                  <li>• Review the new embedding pipeline for optimization opportunities</li>
                  <li>• Consider caching frequent search queries</li>
                  <li>• Evaluate if larger context windows are necessary for all queries</li>
                </ul>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={() => setInvestigatingAnomaly(null)}>
          <Button
            variant="secondary"
            onClick={() => {
              setInvestigatingAnomaly(null);
              if (investigatingAnomaly) {
                setDismissedAnomalies([...dismissedAnomalies, investigatingAnomaly.id]);
              }
            }}
          >
            Dismiss anomaly
          </Button>
          <Button
            variant="secondary"
            icon={Settings}
            onClick={() => {
              setInvestigatingAnomaly(null);
              setShowBudgetModal(true);
            }}
          >
            Adjust budget
          </Button>
          <Button variant="ember" icon={Undo2} onClick={() => setShowRollbackModal(true)}>
            Roll back deployment
          </Button>
        </ModalFooter>
      </Modal>

      {/* Deployment Detail Modal */}
      <Modal
        open={showDeploymentModal}
        onClose={() => setShowDeploymentModal(false)}
        title="Deployment Details"
      >
        <div className="space-y-6">
          {/* Deployment header */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-healthy/10 flex items-center justify-center">
              <Rocket size={24} className="text-blue-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-body-strong text-ink">enterprise-search v1.4.0</h3>
                <Badge tone="healthy">Live</Badge>
              </div>
              <p className="text-body-small text-muted mt-1">Deployed to production</p>
            </div>
          </div>

          {/* Deployment info */}
          <div className="space-y-2">
            <div className="flex justify-between p-3 bg-panel rounded-sm">
              <span className="text-body text-muted">Deployed by</span>
              <span className="text-body text-ink">alex@company.com</span>
            </div>
            <div className="flex justify-between p-3 bg-panel rounded-sm">
              <span className="text-body text-muted">Deployed at</span>
              <span className="text-body text-ink">Dec 3, 2024 at 2:12 PM</span>
            </div>
            <div className="flex justify-between p-3 bg-panel rounded-sm">
              <span className="text-body text-muted">Endpoint</span>
              <span className="text-body text-ink">enterprise-search</span>
            </div>
            <div className="flex justify-between p-3 bg-panel rounded-sm">
              <span className="text-body text-muted">Previous version</span>
              <span className="text-body text-ink">v1.3.2</span>
            </div>
            <div className="flex justify-between p-3 bg-panel rounded-sm">
              <span className="text-body text-muted">Deployment ID</span>
              <span className="text-body font-mono text-ink">dep_8f3k2j1</span>
            </div>
          </div>

          {/* Changes in this deployment */}
          <div>
            <p className="text-label-mono text-muted mb-3">CHANGES IN THIS DEPLOYMENT</p>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 bg-panel rounded-sm">
                <GitBranch size={16} className="text-muted mt-0.5" />
                <div>
                  <p className="text-body text-ink">New embedding pipeline</p>
                  <p className="text-body-small text-muted">Added GPT-4 embeddings for improved search relevance</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-panel rounded-sm">
                <GitBranch size={16} className="text-muted mt-0.5" />
                <div>
                  <p className="text-body text-ink">Increased context window</p>
                  <p className="text-body-small text-muted">Context increased from 4K to 16K tokens</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-panel rounded-sm">
                <GitBranch size={16} className="text-muted mt-0.5" />
                <div>
                  <p className="text-body text-ink">Search re-ranking feature</p>
                  <p className="text-body-small text-muted">Added LLM-based re-ranking for top 20 results</p>
                </div>
              </div>
            </div>
          </div>

          {/* Impact metrics */}
          <div>
            <p className="text-label-mono text-muted mb-3">IMPACT SINCE DEPLOYMENT</p>
            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-ember/5 border-ember/20">
                <div className="p-3 text-center">
                  <p className="text-number-medium text-ember-text">+340%</p>
                  <p className="text-body-small text-muted">Cost increase</p>
                </div>
              </Card>
              <Card className="bg-healthy/5 border-healthy/20">
                <div className="p-3 text-center">
                  <p className="text-number-medium text-healthy">+45%</p>
                  <p className="text-body-small text-muted">Search accuracy</p>
                </div>
              </Card>
              <Card className="bg-panel">
                <div className="p-3 text-center">
                  <p className="text-number-medium text-ink">+180%</p>
                  <p className="text-body-small text-muted">Request volume</p>
                </div>
              </Card>
              <Card className="bg-panel">
                <div className="p-3 text-center">
                  <p className="text-number-medium text-ink">+120ms</p>
                  <p className="text-body-small text-muted">Latency (p95)</p>
                </div>
              </Card>
            </div>
          </div>

          {/* Warning */}
          <Card className="bg-ember-text/5 border-amber-500/20">
            <div className="p-4 flex items-start gap-3">
              <AlertTriangle size={20} className="text-amber-500 flex-shrink-0" />
              <div>
                <p className="text-body-strong text-ink">Cost anomaly linked to this deployment</p>
                <p className="text-body-small text-muted mt-1">
                  This deployment is correlated with a 340% cost increase for the Search team.
                  Consider optimizing or rolling back.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowDeploymentModal(false)}>
          <Button variant="secondary" onClick={() => setShowDeploymentModal(false)}>
            Close
          </Button>
          <Button
            variant="ember"
            icon={Undo2}
            onClick={() => {
              setShowDeploymentModal(false);
              setShowRollbackModal(true);
            }}
          >
            Roll back
          </Button>
        </ModalFooter>
      </Modal>

      {/* Rollback Confirmation Modal */}
      <Modal
        open={showRollbackModal}
        onClose={() => {
          if (!isRollingBack) {
            setShowRollbackModal(false);
            setRollbackComplete(false);
          }
        }}
        title={rollbackComplete ? "Rollback Complete" : "Confirm Rollback"}
      >
        {!isRollingBack && !rollbackComplete && (
          <div className="space-y-6">
            {/* What will happen */}
            <div className="p-4 bg-ember-tint border border-ember/20 rounded-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-ember-text flex-shrink-0" />
                <div>
                  <p className="text-body-strong text-ember-text">This action will revert to the previous deployment</p>
                  <p className="text-body-small text-muted mt-1">
                    Traffic will immediately shift to the previous version. This cannot be undone automatically.
                  </p>
                </div>
              </div>
            </div>

            {/* Rollback details */}
            <div>
              <p className="text-label-mono text-muted mb-3">ROLLBACK DETAILS</p>
              <div className="flex items-center gap-4 p-4 bg-panel rounded-sm">
                <div className="text-center flex-1">
                  <div className="w-10 h-10 rounded-full bg-ember/10 flex items-center justify-center mx-auto mb-2">
                    <Server size={20} className="text-ember" />
                  </div>
                  <p className="text-body-strong text-ink">v1.4.0</p>
                  <p className="text-body-small text-muted">Current</p>
                </div>
                <ArrowRight size={24} className="text-muted" />
                <div className="text-center flex-1">
                  <div className="w-10 h-10 rounded-full bg-healthy/10 flex items-center justify-center mx-auto mb-2">
                    <Server size={20} className="text-healthy" />
                  </div>
                  <p className="text-body-strong text-ink">v1.3.2</p>
                  <p className="text-body-small text-muted">Rolling back to</p>
                </div>
              </div>
            </div>

            {/* What will be reverted */}
            <div>
              <p className="text-label-mono text-muted mb-3">CHANGES BEING REVERTED</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 p-2 text-body-small">
                  <span className="w-2 h-2 rounded-full bg-ember" />
                  <span className="text-muted">New embedding pipeline (GPT-4 embeddings)</span>
                </div>
                <div className="flex items-center gap-2 p-2 text-body-small">
                  <span className="w-2 h-2 rounded-full bg-ember" />
                  <span className="text-muted">Increased context window (16K → 4K tokens)</span>
                </div>
                <div className="flex items-center gap-2 p-2 text-body-small">
                  <span className="w-2 h-2 rounded-full bg-ember" />
                  <span className="text-muted">Search re-ranking feature</span>
                </div>
              </div>
            </div>

            {/* Expected impact */}
            <div>
              <p className="text-label-mono text-muted mb-3">EXPECTED IMPACT</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-healthy/5 border border-healthy/20 rounded-sm text-center">
                  <p className="text-number text-healthy">-340%</p>
                  <p className="text-body-small text-muted">Cost reduction</p>
                </div>
                <div className="p-3 bg-ember/5 border border-ember/20 rounded-sm text-center">
                  <p className="text-number text-ember-text">-45%</p>
                  <p className="text-body-small text-muted">Search accuracy</p>
                </div>
              </div>
            </div>

            {/* Confirmation checkbox */}
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 mt-0.5 accent-ember" />
              <span className="text-body text-muted">
                I understand this will immediately affect production traffic and revert the search accuracy improvements.
              </span>
            </label>
          </div>
        )}

        {isRollingBack && (
          <div className="py-12 text-center">
            <Loader2 size={48} className="mx-auto mb-4 text-ember animate-spin" />
            <p className="text-body-strong text-ink">Rolling back deployment...</p>
            <p className="text-body-small text-muted mt-2">Shifting traffic to v1.3.2</p>
          </div>
        )}

        {rollbackComplete && (
          <div className="py-8 text-center space-y-6">
            <div>
              <div className="w-16 h-16 rounded-full bg-healthy/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-healthy" />
              </div>
              <p className="text-body-strong text-ink">Rollback successful</p>
              <p className="text-body-small text-muted mt-2">
                enterprise-search is now running v1.3.2
              </p>
            </div>

            <Card className="bg-panel">
              <div className="p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">New version</span>
                  <span className="text-body text-ink">v1.3.2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Traffic shifted</span>
                  <span className="text-body text-healthy">100%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Completed at</span>
                  <span className="text-body text-ink">{new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            </Card>

            <p className="text-body-small text-muted">
              Cost should normalize within the next billing cycle. The anomaly alert will be automatically dismissed.
            </p>
          </div>
        )}

        <ModalFooter onCancel={() => {
          if (!isRollingBack) {
            setShowRollbackModal(false);
            setRollbackComplete(false);
          }
        }}>
          {!isRollingBack && !rollbackComplete && (
            <>
              <Button variant="secondary" onClick={() => setShowRollbackModal(false)}>
                Cancel
              </Button>
              <Button
                variant="ember"
                icon={Undo2}
                onClick={async () => {
                  setIsRollingBack(true);
                  await new Promise(resolve => setTimeout(resolve, 2500));
                  setIsRollingBack(false);
                  setRollbackComplete(true);
                }}
              >
                Confirm rollback
              </Button>
            </>
          )}
          {rollbackComplete && (
            <Button
              variant="primary"
              onClick={() => {
                setShowRollbackModal(false);
                setRollbackComplete(false);
                setInvestigatingAnomaly(null);
                if (investigatingAnomaly) {
                  setDismissedAnomalies([...dismissedAnomalies, investigatingAnomaly.id]);
                }
              }}
            >
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Model Detail Modal */}
      <Modal
        open={!!selectedModel}
        onClose={() => setSelectedModel(null)}
        title={selectedModel?.model || "Model Details"}
      >
        {selectedModel && (
          <div className="space-y-6">
            {/* Summary stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-panel">
                <div className="p-4 text-center">
                  <p className="text-label-mono text-muted mb-1">TOTAL SPEND</p>
                  <p className="text-number-large text-ink">{formatCurrency(selectedModel.spend)}</p>
                  <p className="text-body-small text-muted mt-1">This month</p>
                </div>
              </Card>
              <Card className="bg-panel">
                <div className="p-4 text-center">
                  <p className="text-label-mono text-muted mb-1">REQUESTS</p>
                  <p className="text-number-large text-ink">{formatNumber(selectedModel.requests)}</p>
                  <p className="text-body-small text-muted mt-1">This month</p>
                </div>
              </Card>
            </div>

            {/* Cost metrics */}
            <div>
              <p className="text-label-mono text-muted mb-3">COST METRICS</p>
              <div className="space-y-2">
                <div className="flex justify-between p-3 bg-panel rounded-sm">
                  <span className="text-body text-muted">Average cost per request</span>
                  <span className="text-number text-ink">${selectedModel.avgCost.toFixed(4)}</span>
                </div>
                <div className="flex justify-between p-3 bg-panel rounded-sm">
                  <span className="text-body text-muted">Input tokens (avg)</span>
                  <span className="text-number text-ink">~{formatNumber(Math.round(selectedModel.requests * 0.8))} tokens</span>
                </div>
                <div className="flex justify-between p-3 bg-panel rounded-sm">
                  <span className="text-body text-muted">Output tokens (avg)</span>
                  <span className="text-number text-ink">~{formatNumber(Math.round(selectedModel.requests * 0.3))} tokens</span>
                </div>
                <div className="flex justify-between p-3 bg-panel rounded-sm">
                  <span className="text-body text-muted">vs last month</span>
                  <span className="text-number text-healthy flex items-center gap-1">
                    <TrendingDown size={14} />
                    -8%
                  </span>
                </div>
              </div>
            </div>

            {/* Usage by team */}
            <div>
              <p className="text-label-mono text-muted mb-3">USAGE BY TEAM</p>
              <div className="space-y-3">
                {[
                  { team: "ML Platform", pct: 45, spend: selectedModel.spend * 0.45 },
                  { team: "Search", pct: 30, spend: selectedModel.spend * 0.30 },
                  { team: "Recommendations", pct: 18, spend: selectedModel.spend * 0.18 },
                  { team: "Experiments", pct: 7, spend: selectedModel.spend * 0.07 },
                ].map((item) => (
                  <div key={item.team} className="flex items-center gap-3">
                    <span className="w-32 text-body text-ink">{item.team}</span>
                    <div className="flex-1 h-2 bg-panel rounded-full overflow-hidden">
                      <div
                        className="h-full bg-ember rounded-full"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-number-small text-muted">{item.pct}%</span>
                    <span className="w-20 text-right text-number-small text-ink">{formatCurrency(item.spend)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top endpoints */}
            <div>
              <p className="text-label-mono text-muted mb-3">TOP ENDPOINTS</p>
              <div className="space-y-2">
                {[
                  { endpoint: "support-classifier", requests: Math.round(selectedModel.requests * 0.35), spend: selectedModel.spend * 0.35 },
                  { endpoint: "retail-support", requests: Math.round(selectedModel.requests * 0.28), spend: selectedModel.spend * 0.28 },
                  { endpoint: "doc-extractor", requests: Math.round(selectedModel.requests * 0.22), spend: selectedModel.spend * 0.22 },
                  { endpoint: "clinic-triage", requests: Math.round(selectedModel.requests * 0.15), spend: selectedModel.spend * 0.15 },
                ].map((item) => (
                  <div key={item.endpoint} className="flex items-center justify-between p-3 bg-panel rounded-sm">
                    <div>
                      <p className="text-body text-ink">{item.endpoint}</p>
                      <p className="text-body-small text-muted">{formatNumber(item.requests)} requests</p>
                    </div>
                    <span className="text-number text-ink">{formatCurrency(item.spend)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Spend trend */}
            <div>
              <p className="text-label-mono text-muted mb-3">SPEND TREND (14 DAYS)</p>
              <div className="h-20 flex items-end gap-1">
                {[65, 72, 68, 75, 80, 78, 82, 85, 79, 83, 88, 85, 90, 87].map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-ember/60 rounded-t-sm"
                    style={{ height: `${val}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1 text-body-small text-muted">
                <span>Nov 24</span>
                <span>Dec 7</span>
              </div>
            </div>

            {/* Optimization suggestions */}
            <Card className="bg-healthy/5 border-healthy/20">
              <div className="p-4">
                <p className="text-body-strong text-ink mb-2">Optimization opportunities</p>
                <ul className="space-y-1 text-body text-muted">
                  <li>• Consider using {selectedModel.model.includes("GPT-4") ? "GPT-4-turbo" : "a smaller model"} for simple queries</li>
                  <li>• Enable semantic caching to reduce repeated requests</li>
                  <li>• Review prompts for token efficiency</li>
                </ul>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedModel(null)}>
          <Button variant="secondary" onClick={() => setSelectedModel(null)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            const modelName = selectedModel?.model;
            setSelectedModel(null);
            setGroupBy("model");
            // Find the matching row ID and highlight it
            const matchingRow = costByModelBreakdown.find(m => m.name === modelName);
            if (matchingRow) {
              setHighlightedRow(matchingRow.id);
              // Clear highlight after 3 seconds
              setTimeout(() => setHighlightedRow(null), 3000);
            }
          }}>
            View in breakdown
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
