"use client";

import { useState } from "react";
import { GitMerge, Plus, Play, Pause, ArrowRight, Settings, Check, Copy, Download, Upload, GripVertical, Loader2, FileCode, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, StatGrid, Modal, ModalFooter, Toggle } from "@/components/ui";
import {
  routingStats,
  routingRules,
  routingPolicy,
  routingByModel,
  routingFallbacks,
  type RoutingRule
} from "@/lib/mock";

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function formatCurrency(num: number): string {
  if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
  return `$${num.toFixed(2)}`;
}

// Routing flow node component
function FlowNode({ label, model, cost, color, isLast = false }: {
  label: string;
  model: string;
  cost: string;
  color: string;
  isLast?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={`px-3 py-1.5 rounded-sm text-body-small font-medium ${color}`}>
        {label}
      </div>
      <ChevronRight size={14} className="text-muted" />
      <div className="text-body-small">
        <span className="text-ink">{model}</span>
        <span className="text-muted ml-1">({cost})</span>
      </div>
    </div>
  );
}

export default function RoutingPage() {
  const [showAddRule, setShowAddRule] = useState(false);
  const [showTestPolicy, setShowTestPolicy] = useState(false);
  const [showYamlExport, setShowYamlExport] = useState(false);
  const [testPrompt, setTestPrompt] = useState("");
  const [testResults, setTestResults] = useState<Array<{ prompt: string; model: string; rule: string; cost: number }>>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [editingRule, setEditingRule] = useState<RoutingRule | null>(null);

  // Calculate totals for statistics
  const totalRequests = routingByModel.reduce((sum, m) => sum + m.requests, 0);
  const avgCost = routingByModel.reduce((sum, m) => sum + m.avgCost * m.requests, 0) / totalRequests;
  const avgLatency = routingByModel.reduce((sum, m) => sum + m.avgLatency * m.requests, 0) / totalRequests;

  // Calculate savings vs all GPT-4
  const gpt4Cost = 0.028;
  const actualCost = avgCost;
  const monthlySavings = (gpt4Cost - actualCost) * totalRequests * 30;

  const handleTestPolicy = async () => {
    setIsTesting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setTestResults([
      { prompt: "What's the weather?", model: "Llama 3 8B", rule: "simple-queries", cost: 0.0008 },
      { prompt: "Write a Python function to sort...", model: "CodeLlama 34B", rule: "code-requests", cost: 0.007 },
      { prompt: "Analyze this quarterly report...", model: "GPT-4 Turbo", rule: "enterprise", cost: 0.028 },
      { prompt: "Summarize this article...", model: "Llama 3 70B", rule: "default", cost: 0.011 },
      { prompt: "Hello, how are you?", model: "Llama 3 8B", rule: "simple-queries", cost: 0.0008 },
    ]);
    setIsTesting(false);
  };

  const yamlContent = `# Routing Policy: ${routingPolicy.name}
# ${routingPolicy.description}
# Updated: ${routingPolicy.updatedAt}

default_model: ${routingPolicy.defaultModel}

rules:
${routingRules.map(rule => `  - name: ${rule.name}
    priority: ${rule.priority}
    conditions:
${rule.conditions.map(c => `      - field: ${c.field}
        operator: ${c.operator}
        value: "${c.value}"`).join('\n')}
    target: ${rule.targetModel}
    fallback: ${rule.fallbackModel || 'null'}
    enabled: ${rule.enabled}`).join('\n\n')}

fallback_chains:
  llama-3-8b: [llama-3-70b, gpt-4-turbo]
  codellama-34b: [gpt-4-turbo]
  llama-3-70b: [gpt-4-turbo]
`;

  return (
    <AppShell
      section="OPTIMIZE"
      title="Smart Router"
    >
      <div className="space-y-6">
        {/* Stats row */}
        <StatGrid stats={routingStats} />

        {/* Active policy header */}
        <Card>
          <div className="p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-healthy/10 flex items-center justify-center">
                  <GitMerge size={20} className="text-healthy" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-body-strong text-ink">{routingPolicy.name}</h3>
                    <Badge tone="healthy">Active</Badge>
                  </div>
                  <p className="text-body-small text-muted">
                    {routingPolicy.rules.length} rules · Default: {routingPolicy.defaultModel} · Updated {routingPolicy.updatedAt}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" icon={Copy} onClick={() => console.log("Duplicate")}>
                  Duplicate
                </Button>
                <Button variant="secondary" icon={FileCode} onClick={() => setShowYamlExport(true)}>
                  YAML
                </Button>
                <Button variant="primary" icon={Play} onClick={() => setShowTestPolicy(true)}>
                  Test policy
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Routing flow visualization */}
        <Card>
          <SectionHeader
            title="Routing flow"
            subtitle="How requests are classified and routed"
          />
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="px-4 py-2 bg-panel rounded-sm border border-line">
                <p className="text-body-small text-muted">Incoming</p>
                <p className="text-body-strong text-ink">Request</p>
              </div>
              <ArrowRight size={20} className="text-muted" />
              <div className="px-4 py-2 bg-panel border border-line rounded-sm">
                <p className="text-body-small text-blue-600">Classifier</p>
                <p className="text-body-strong text-ink">Analyze</p>
              </div>
              <ArrowRight size={20} className="text-muted" />
              <div className="flex-1 space-y-2">
                <FlowNode label="simple" model="Llama 3 8B" cost="$0.001" color="bg-healthy/10 text-healthy" />
                <FlowNode label="code" model="CodeLlama 34B" cost="$0.008" color="bg-ember-tint text-ember-text" />
                <FlowNode label="medium" model="Llama 3 70B" cost="$0.012" color="bg-panel text-muted" />
                <FlowNode label="complex" model="GPT-4 Turbo" cost="$0.030" color="bg-ember/10 text-ember" isLast />
              </div>
            </div>
          </div>
        </Card>

        {/* Rules table */}
        <Card>
          <SectionHeader
            title={`Rules (${routingRules.length})`}
            subtitle="Drag to reorder priority · Higher priority rules evaluated first"
            trailing={
              <Button variant="primary" icon={Plus} onClick={() => setShowAddRule(true)}>
                Add rule
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                {
                  key: "drag",
                  header: "",
                  className: "w-10",
                  render: () => (
                    <GripVertical size={16} className="text-muted cursor-grab" />
                  )
                },
                {
                  key: "priority",
                  header: "Priority",
                  className: "w-20",
                  render: (item) => <span className="text-number font-medium text-ink">{item.priority}</span>
                },
                { key: "name", header: "Rule Name", className: "w-1/5" },
                {
                  key: "conditions",
                  header: "Condition",
                  render: (item) => (
                    <div className="flex flex-wrap gap-1">
                      {item.conditions.map((cond, i) => (
                        <span key={i} className="px-2 py-0.5 bg-panel rounded text-body-small text-muted">
                          {cond.field}={cond.value}
                          {i < item.conditions.length - 1 && cond.operator === "lt" && `, <${cond.value}`}
                        </span>
                      ))}
                    </div>
                  )
                },
                {
                  key: "target",
                  header: "Target",
                  render: (item) => <span className="text-body font-medium text-ink">{item.targetModel}</span>
                },
                {
                  key: "status",
                  header: "",
                  className: "w-24",
                  render: (item) => (
                    <div className="flex items-center gap-2">
                      <Toggle checked={item.enabled} onChange={() => console.log("Toggle:", item.id)} />
                    </div>
                  )
                },
              ]}
              data={routingRules}
              keyField="id"
              onRowClick={(item) => setEditingRule(item)}
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {routingRules.map((rule) => (
                <ListRow
                  key={rule.id}
                  title={rule.name}
                  meta={`Priority ${rule.priority} → ${rule.targetModel}`}
                  trailing={
                    <Badge tone={rule.enabled ? "healthy" : "neutral"}>
                      {rule.enabled ? "Active" : "Paused"}
                    </Badge>
                  }
                  onClick={() => setEditingRule(rule)}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>

        {/* Fallback chains */}
        <Card>
          <SectionHeader
            title="Fallback chains"
            subtitle="When primary model fails (timeout, error, low confidence)"
          />
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
              <span className="text-body font-medium text-ink w-28">Llama 3 8B</span>
              <div className="flex items-center gap-2 text-body-small text-muted">
                <span className="px-2 py-0.5 bg-ember-tint text-ember-text rounded">timeout/error</span>
                <ArrowRight size={12} />
              </div>
              <span className="text-body text-ink">Llama 3 70B</span>
              <div className="flex items-center gap-2 text-body-small text-muted">
                <span className="px-2 py-0.5 bg-ember-tint text-ember-text rounded">timeout/error</span>
                <ArrowRight size={12} />
              </div>
              <span className="text-body text-ink">GPT-4 Turbo</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
              <span className="text-body font-medium text-ink w-28">CodeLlama 34B</span>
              <div className="flex items-center gap-2 text-body-small text-muted">
                <span className="px-2 py-0.5 bg-ember-tint text-ember-text rounded">timeout/error</span>
                <ArrowRight size={12} />
              </div>
              <span className="text-body text-ink">GPT-4 Turbo</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-panel rounded-sm">
              <span className="text-body font-medium text-ink w-28">Llama 3 70B</span>
              <div className="flex items-center gap-2 text-body-small text-muted">
                <span className="px-2 py-0.5 bg-ember-tint text-ember-text rounded">timeout/error</span>
                <ArrowRight size={12} />
              </div>
              <span className="text-body text-ink">GPT-4 Turbo</span>
            </div>
          </div>
        </Card>

        {/* Statistics table with totals */}
        <Card>
          <SectionHeader
            title="Statistics (Last 7 days)"
            subtitle="Performance metrics by routed model"
          />
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "model", header: "Model", className: "w-1/4" },
                { key: "requests", header: "Requests", render: (item) => <span className="text-number">{formatNumber(item.requests)}</span> },
                { key: "percentage", header: "% of Total", render: (item) => <span className="text-number">{item.percentage}%</span> },
                { key: "avgCost", header: "Avg Cost", render: (item) => <span className="text-number">${item.avgCost.toFixed(4)}</span> },
                { key: "avgLatency", header: "Avg Latency", render: (item) => <span className="text-number">{item.avgLatency}ms</span> },
              ]}
              data={routingByModel}
              keyField="model"
              footer={[
                <span key="label" className="text-body-strong">TOTAL</span>,
                <span key="requests" className="text-number-medium text-ink">{formatNumber(totalRequests)}</span>,
                <span key="pct" className="text-number">100%</span>,
                <span key="cost" className="text-number">${avgCost.toFixed(4)}</span>,
                <span key="latency" className="text-number">{Math.round(avgLatency)}ms</span>,
              ]}
            />
          </div>

          {/* Savings callout */}
          <div className="mx-4 mb-4 p-4 bg-healthy/5 border border-healthy/20 rounded-sm">
            <div className="flex items-center gap-3">
              <div className="text-2xl">💰</div>
              <div>
                <p className="text-body-strong text-healthy">
                  Estimated savings: {formatCurrency(monthlySavings)}/month
                </p>
                <p className="text-body-small text-muted">
                  Compared to routing all requests to GPT-4 Turbo
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Fallback events */}
        <Card>
          <SectionHeader
            title="Fallback events"
            subtitle="Recent fallback triggers"
            trailing={
              <Badge tone="neutral">{routingFallbacks.reduce((sum, f) => sum + f.count, 0)} today</Badge>
            }
          />
          <ListRowGroup>
            {routingFallbacks.map((fallback, i) => (
              <ListRow
                key={i}
                title={
                  <span className="inline-flex items-center gap-2">
                    <span>{fallback.from}</span>
                    <ArrowRight size={12} className="text-muted" />
                    <span>{fallback.to}</span>
                  </span>
                }
                meta={fallback.reason}
                trailing={
                  <span className="text-number-medium text-muted">{fallback.count}</span>
                }
              />
            ))}
          </ListRowGroup>
        </Card>
      </div>

      {/* Add Rule Modal */}
      <Modal
        open={showAddRule || !!editingRule}
        onClose={() => { setShowAddRule(false); setEditingRule(null); }}
        title={editingRule ? `Edit rule: ${editingRule.name}` : "Add routing rule"}
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Rule name</label>
            <input
              type="text"
              defaultValue={editingRule?.name || ""}
              placeholder="e.g., High-value customers"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Priority</label>
            <input
              type="number"
              defaultValue={editingRule?.priority || 50}
              min={1}
              max={100}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
            <p className="text-body-small text-muted mt-1">Higher priority rules are evaluated first (1-100)</p>
          </div>

          <div>
            <label className="text-label-mono text-muted block mb-2">CONDITIONS</label>
            <div className="space-y-2">
              {(editingRule?.conditions || [{ field: "complexity", operator: "eq", value: "" }]).map((cond, i) => (
                <div key={i} className="flex gap-2">
                  <select
                    defaultValue={cond.field}
                    className="flex-1 h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="complexity">Complexity</option>
                    <option value="domain">Domain</option>
                    <option value="tokens">Token count</option>
                    <option value="customer_tier">Customer tier</option>
                    <option value="latency_requirement">Latency requirement</option>
                  </select>
                  <select
                    defaultValue={cond.operator}
                    className="w-24 h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="eq">=</option>
                    <option value="lt">&lt;</option>
                    <option value="gt">&gt;</option>
                    <option value="contains">contains</option>
                  </select>
                  <input
                    type="text"
                    defaultValue={cond.value}
                    placeholder="value"
                    className="flex-1 h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
              ))}
              <Button variant="secondary" icon={Plus} className="text-ember-text">
                Add condition
              </Button>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Target model</label>
            <select
              defaultValue={editingRule?.targetModel || "llama-3-8b"}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="llama-3-8b">Llama 3 8B ($0.001/req)</option>
              <option value="llama-3-70b">Llama 3 70B ($0.012/req)</option>
              <option value="codellama-34b">CodeLlama 34B ($0.008/req)</option>
              <option value="gpt-4-turbo">GPT-4 Turbo ($0.030/req)</option>
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Fallback model (optional)</label>
            <select
              defaultValue={editingRule?.fallbackModel || ""}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">None</option>
              <option value="llama-3-70b">Llama 3 70B</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-line">
            <div>
              <p className="text-body-strong text-ink">Enabled</p>
              <p className="text-body-small text-muted">Rule will be active immediately</p>
            </div>
            <Toggle checked={editingRule?.enabled ?? true} onChange={() => {}} />
          </div>
        </div>

        <ModalFooter onCancel={() => { setShowAddRule(false); setEditingRule(null); }}>
          {editingRule && (
            <Button variant="secondary" onClick={() => console.log("Delete rule")}>
              Delete
            </Button>
          )}
          <Button variant="primary" onClick={() => { setShowAddRule(false); setEditingRule(null); }}>
            {editingRule ? "Save changes" : "Create rule"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Test Policy Modal */}
      <Modal
        open={showTestPolicy}
        onClose={() => { setShowTestPolicy(false); setTestResults([]); }}
        title="Test routing policy"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Upload sample requests or enter prompts to see how they would be routed.
          </p>

          <div className="flex gap-2">
            <Button variant="secondary" icon={Upload} className="flex-1">
              Upload CSV
            </Button>
            <Button variant="secondary" icon={Upload} className="flex-1">
              Upload JSON
            </Button>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Or enter test prompts (one per line)</label>
            <textarea
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              placeholder="What's the weather today?&#10;Write a Python function to sort an array&#10;Analyze this quarterly financial report..."
              className="w-full h-32 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none font-mono text-sm"
            />
          </div>

          {isTesting && (
            <div className="py-8 text-center">
              <Loader2 size={32} className="mx-auto mb-3 text-ember animate-spin" />
              <p className="text-body text-muted">Testing routing decisions...</p>
            </div>
          )}

          {testResults.length > 0 && (
            <>
              <div>
                <p className="text-label-mono text-muted mb-2">ROUTING RESULTS</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {testResults.map((result, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-panel rounded-sm">
                      <div className="flex-1 min-w-0">
                        <p className="text-body-small text-ink truncate">{result.prompt}</p>
                        <p className="text-body-small text-muted">Rule: {result.rule}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-body-small font-medium text-ink">{result.model}</p>
                        <p className="text-body-small text-muted">${result.cost.toFixed(4)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Card className="bg-panel">
                <div className="p-4 space-y-3">
                  <p className="text-label-mono text-muted">PROJECTED DISTRIBUTION</p>
                  <div className="flex h-6 rounded-sm overflow-hidden">
                    <div className="bg-healthy flex items-center justify-center" style={{ width: "40%" }}>
                      <span className="text-white text-body-small font-medium">40%</span>
                    </div>
                    <div className="bg-ember-text flex items-center justify-center" style={{ width: "20%" }}>
                      <span className="text-white text-body-small font-medium">20%</span>
                    </div>
                    <div className="bg-healthy flex items-center justify-center" style={{ width: "20%" }}>
                      <span className="text-white text-body-small font-medium">20%</span>
                    </div>
                    <div className="bg-ember flex items-center justify-center" style={{ width: "20%" }}>
                      <span className="text-white text-body-small font-medium">20%</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-body-small">
                    <span className="text-muted">Avg cost: <span className="text-ink font-medium">$0.0094</span></span>
                    <span className="text-healthy font-medium">68% savings vs GPT-4</span>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>

        <ModalFooter onCancel={() => { setShowTestPolicy(false); setTestResults([]); }}>
          <Button
            variant="primary"
            icon={Play}
            onClick={handleTestPolicy}
            disabled={isTesting}
          >
            {isTesting ? "Testing..." : "Run test"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* YAML Export Modal */}
      <Modal
        open={showYamlExport}
        onClose={() => setShowYamlExport(false)}
        title="Export/Import YAML"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Export your routing policy as YAML for version control, or import an existing configuration.
          </p>

          <div>
            <label className="text-label-mono text-muted block mb-2">POLICY YAML</label>
            <pre className="w-full h-64 p-3 bg-panel border border-line rounded-sm text-body-small text-ink overflow-auto font-mono text-xs">
              {yamlContent}
            </pre>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              icon={Copy}
              className="flex-1"
              onClick={() => navigator.clipboard.writeText(yamlContent)}
            >
              Copy to clipboard
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              className="flex-1"
              onClick={() => console.log("Download YAML")}
            >
              Download file
            </Button>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowYamlExport(false)}>
          <Button variant="secondary" icon={Upload}>
            Import YAML
          </Button>
          <Button variant="primary" onClick={() => setShowYamlExport(false)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
