"use client";

import { useState, useRef } from "react";
import { Shield, Plus, Eye, AlertTriangle, Ban, FileEdit, AlertCircle, Copy, Download, Settings, Check, Trash2, Play, Bell } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, StatGrid, Modal, ModalFooter, Toggle } from "@/components/ui";
import {
  guardrailStats,
  guardrailPolicies,
  guardrailViolationsExtended,
  guardrailViolationsByType,
  guardrailRuleTypes,
  piiTypes,
  toxicityCategories,
  availableEndpoints,
  type GuardrailViolation,
  type GuardrailPolicy,
  type GuardrailRule
} from "@/lib/mock";

function getSeverityTone(severity: GuardrailViolation["severity"]): "healthy" | "alert" | "neutral" | "promoted" {
  switch (severity) {
    case "critical": return "alert";
    case "high": return "alert";
    case "medium": return "neutral";
    case "low": return "healthy";
  }
}

function getActionIcon(action: string) {
  switch (action) {
    case "block": return Ban;
    case "redact": return FileEdit;
    case "warn": return AlertCircle;
    default: return Eye;
  }
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    pii: "bg-ember-tint text-ember-text",
    toxicity: "bg-ember-tint text-ember",
    jailbreak: "bg-ember-tint text-ember-text",
    topic: "bg-panel text-muted",
    regex: "bg-panel text-subtle",
    custom: "bg-healthy-tint text-healthy",
  };

  return (
    <span className={`px-2 py-0.5 rounded text-body-small font-medium ${colors[type] || colors.custom}`}>
      {type.toUpperCase()}
    </span>
  );
}

export default function GuardrailsPage() {
  const [showAddPolicy, setShowAddPolicy] = useState(false);
  const [showViolation, setShowViolation] = useState<GuardrailViolation | null>(null);
  const [showPolicy, setShowPolicy] = useState<GuardrailPolicy | null>(null);
  const [showEditRule, setShowEditRule] = useState<{ rule: GuardrailRule; policyId: string } | null>(null);
  const [showTestRule, setShowTestRule] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showAlertConfig, setShowAlertConfig] = useState(false);

  // Filters
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string | null>(null);
  const [filterAction, setFilterAction] = useState<string | null>(null);

  // Test state
  const [testText, setTestText] = useState("");
  const [testResult, setTestResult] = useState<{ detected: boolean; type?: string; details?: string } | null>(null);
  const [highlightViolations, setHighlightViolations] = useState(false);

  const violationsRef = useRef<HTMLDivElement>(null);

  const handleViewDetails = (type: string) => {
    setFilterType(type);
    setFilterSeverity("critical");
    setHighlightViolations(true);

    // Scroll to violations section
    setTimeout(() => {
      violationsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    // Remove highlight after animation
    setTimeout(() => {
      setHighlightViolations(false);
    }, 2000);
  };

  const filteredViolations = guardrailViolationsExtended.filter(v => {
    if (filterType && v.ruleType !== filterType) return false;
    if (filterSeverity && v.severity !== filterSeverity) return false;
    if (filterAction && v.action !== filterAction) return false;
    return true;
  });

  const handleTestRule = () => {
    // Simulate test
    if (testText.includes("SSN") || testText.includes("123-45-6789")) {
      setTestResult({ detected: true, type: "SSN", details: "Social Security Number pattern detected" });
    } else if (testText.includes("@") && testText.includes(".")) {
      setTestResult({ detected: true, type: "Email", details: "Email address detected" });
    } else if (testText.toLowerCase().includes("ignore") && testText.toLowerCase().includes("instructions")) {
      setTestResult({ detected: true, type: "Jailbreak", details: "Potential jailbreak attempt detected" });
    } else {
      setTestResult({ detected: false });
    }
  };

  const totalViolations = guardrailViolationsByType.reduce((sum, t) => sum + t.count, 0);

  return (
    <AppShell
      section="OPERATE"
      title="Guardrails"
      action={{ label: "New policy", icon: Plus, onClick: () => setShowAddPolicy(true) }}
    >
      <div className="space-y-6">
        {/* Stats row */}
        <StatGrid stats={guardrailStats} />

        {/* Critical violations alert */}
        {guardrailViolationsExtended.some(v => v.severity === "critical") && (
          <Card variant="alert">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" role="alert">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-ember-text flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-body-strong text-ember-text mb-1">
                    {guardrailViolationsExtended.filter(v => v.severity === "critical").length} critical violations blocked
                  </h3>
                  <p className="text-body text-ink">
                    Jailbreak attempts detected on support-classifier and retail-support. All requests were blocked.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <Button variant="secondary" icon={Eye} onClick={() => handleViewDetails("jailbreak")}>
                  View details
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Active Policies */}
        <Card>
          <SectionHeader
            title={`Active Policies (${guardrailPolicies.length})`}
            subtitle="Click to view rules and settings"
          />
          <div className="divide-y divide-line">
            {guardrailPolicies.map((policy) => (
              <div
                key={policy.id}
                className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                onClick={() => setShowPolicy(policy)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${policy.isActive ? "bg-healthy" : "bg-muted"}`} />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-body-strong text-ink">{policy.name}</h3>
                        <Badge tone={policy.isActive ? "healthy" : "neutral"}>
                          {policy.isActive ? "Active" : "Paused"}
                        </Badge>
                      </div>
                      <p className="text-body-small text-muted mb-2">
                        Applied to: {policy.appliedTo.length} endpoints
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {policy.rules.map((rule) => (
                          <span key={rule.id} className="text-body-small text-muted">
                            {rule.name} ({rule.action})
                            {rule !== policy.rules[policy.rules.length - 1] && ", "}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-number-medium text-ink">{policy.violationsToday}</p>
                    <p className="text-body-small text-muted">violations today</p>
                    <div className="flex gap-2 mt-2">
                      <Button variant="secondary" onClick={(e) => { e.stopPropagation(); setShowPolicy(policy); }}>
                        Edit
                      </Button>
                      <Button variant="secondary" onClick={(e) => { e.stopPropagation(); }}>
                        {policy.isActive ? "Disable" : "Enable"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Violation Stats + Recent Violations */}
        <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-4 xl:gap-6">
          {/* Violation Stats */}
          <Card>
            <SectionHeader
              title="Violation Stats"
              subtitle="Last 24 hours"
            />
            <div className="p-4 space-y-3">
              {guardrailViolationsByType.map((item, i) => {
                const colors = ["bg-ember", "bg-ember-text", "bg-healthy", "bg-muted"];
                const barWidth = (item.count / Math.max(...guardrailViolationsByType.map(t => t.count))) * 100;

                return (
                  <button
                    key={item.type}
                    onClick={() => setFilterType(filterType === item.type.toLowerCase() ? null : item.type.toLowerCase())}
                    className={`w-full text-left p-3 rounded-sm border transition-all ${
                      filterType === item.type.toLowerCase()
                        ? "border-ember bg-ember-tint"
                        : "border-line hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-body text-ink">{item.type}</span>
                      <span className="text-number-medium text-ink">{item.count}</span>
                    </div>
                    <div className="h-2 bg-panel rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colors[i]}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </button>
                );
              })}
              <div className="pt-3 border-t border-line">
                <div className="flex justify-between text-body-small">
                  <span className="text-muted">Total blocked</span>
                  <span className="text-ink font-medium">{totalViolations} (0.12% of requests)</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Violations */}
          <div ref={violationsRef} className={`rounded-lg transition-all duration-500 ${highlightViolations ? "ring-2 ring-ember ring-offset-2" : ""}`}>
            <Card>
              <SectionHeader
                title={filterType ? `${filterType.charAt(0).toUpperCase() + filterType.slice(1)} Violations` : "Recent Violations"}
                subtitle={filterType || filterSeverity || filterAction ? `${filteredViolations.length} critical violations found` : "All violations"}
              trailing={
                <div className="flex items-center gap-2">
                  {/* Severity filter */}
                  <select
                    value={filterSeverity || ""}
                    onChange={(e) => setFilterSeverity(e.target.value || null)}
                    className="h-9 px-3 bg-card border border-line rounded-sm text-body-small text-ink"
                  >
                    <option value="">All severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>

                  {/* Action filter */}
                  <select
                    value={filterAction || ""}
                    onChange={(e) => setFilterAction(e.target.value || null)}
                    className="h-9 px-3 bg-card border border-line rounded-sm text-body-small text-ink"
                  >
                    <option value="">All actions</option>
                    <option value="block">Blocked</option>
                    <option value="redact">Redacted</option>
                    <option value="warn">Warned</option>
                  </select>

                  {(filterType || filterSeverity || filterAction) && (
                    <Button variant="secondary" onClick={() => { setFilterType(null); setFilterSeverity(null); setFilterAction(null); }}>
                      Clear
                    </Button>
                  )}

                  <Button variant="secondary" icon={Download} onClick={() => setShowExport(true)}>
                    Export
                  </Button>

                  <Button variant="secondary" icon={Bell} onClick={() => setShowAlertConfig(true)}>
                    Alerts
                  </Button>
                </div>
              }
            />

            <DataTable
              columns={[
                { key: "timestamp", header: "Time", className: "w-24" },
                { key: "endpoint", header: "Endpoint", className: "w-36" },
                {
                  key: "ruleType",
                  header: "Type",
                  className: "w-24",
                  render: (item) => <TypeBadge type={item.ruleType} />
                },
                { key: "ruleName", header: "Rule" },
                {
                  key: "severity",
                  header: "Severity",
                  className: "w-20",
                  render: (item) => (
                    <Badge tone={getSeverityTone(item.severity)}>
                      {item.severity}
                    </Badge>
                  )
                },
                {
                  key: "action",
                  header: "Action",
                  className: "w-24",
                  render: (item) => {
                    const Icon = getActionIcon(item.action);
                    return (
                      <div className="flex items-center gap-1.5">
                        <Icon size={14} className="text-muted" />
                        <span className="text-body-small text-muted capitalize">{item.action}</span>
                      </div>
                    );
                  }
                },
                {
                  key: "view",
                  header: "",
                  className: "w-10",
                  render: (item) => (
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowViolation(item); }}
                      className="p-1.5 rounded text-muted hover:text-ink hover:bg-panel"
                    >
                      <Eye size={14} />
                    </button>
                  )
                },
              ]}
              data={filteredViolations}
              keyField="id"
              onRowClick={(item) => setShowViolation(item)}
            />

            <div className="p-4 border-t border-line flex justify-between items-center">
              <span className="text-body-small text-muted">
                Showing {filteredViolations.length} of {guardrailViolationsExtended.length} violations
              </span>
              <Button variant="secondary">View all violations</Button>
            </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Violation Detail Modal */}
      <Modal
        open={!!showViolation}
        onClose={() => setShowViolation(null)}
        title="Violation details"
      >
        {showViolation && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <TypeBadge type={showViolation.ruleType} />
                  <Badge tone={getSeverityTone(showViolation.severity)}>
                    {showViolation.severity}
                  </Badge>
                </div>
                <p className="text-body-strong text-ink">{showViolation.ruleName}</p>
                <p className="text-body-small text-muted">{showViolation.timestamp}</p>
              </div>
              <div className="text-right">
                <p className="text-body-small text-muted">Endpoint</p>
                <p className="text-body text-ink">{showViolation.endpoint}</p>
              </div>
            </div>

            {/* Details */}
            <Card className="bg-panel">
              <div className="p-4">
                <p className="text-label-mono text-muted mb-2">WHAT HAPPENED</p>
                <p className="text-body text-ink">{showViolation.details}</p>
              </div>
            </Card>

            {/* Input preview */}
            {showViolation.inputPreview && (
              <div>
                <p className="text-label-mono text-muted mb-2">INPUT PREVIEW (REDACTED)</p>
                <Card className="bg-panel">
                  <p className="text-body text-ink font-mono text-sm">{showViolation.inputPreview}</p>
                </Card>
              </div>
            )}

            {/* Action taken */}
            <div className={`flex items-center gap-3 p-3 rounded-sm ${
              showViolation.action === "block" ? "bg-ember-tint border border-ember/20" :
              showViolation.action === "redact" ? "bg-panel border border-line" :
              "bg-ember-tint border border-ember/20"
            }`}>
              {(() => {
                const Icon = getActionIcon(showViolation.action);
                return <Icon size={20} className={
                  showViolation.action === "block" ? "text-ember-text" :
                  showViolation.action === "redact" ? "text-blue-600" :
                  "text-amber-600"
                } />;
              })()}
              <div>
                <p className={`text-body-strong capitalize ${
                  showViolation.action === "block" ? "text-ember-text" :
                  showViolation.action === "redact" ? "text-blue-600" :
                  "text-amber-600"
                }`}>
                  Request {showViolation.action === "block" ? "blocked" : showViolation.action === "redact" ? "redacted" : "warned"}
                </p>
                <p className="text-body-small text-muted">
                  Policy: {guardrailPolicies.find(p => p.id === showViolation.policyId)?.name}
                </p>
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setShowViolation(null)}>
          <Button variant="secondary" onClick={() => setShowViolation(null)}>
            Mark as false positive
          </Button>
          <Button variant="primary" onClick={() => setShowViolation(null)}>
            Done
          </Button>
        </ModalFooter>
      </Modal>

      {/* Policy Detail/Edit Modal */}
      <Modal
        open={!!showPolicy}
        onClose={() => setShowPolicy(null)}
        title={showPolicy?.name || "Policy"}
      >
        {showPolicy && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body text-muted">{showPolicy.description}</p>
              </div>
              <Toggle checked={showPolicy.isActive} onChange={() => console.log("Toggle policy")} />
            </div>

            {/* Applied to */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-label-mono text-muted">APPLIED TO ({showPolicy.appliedTo.length} endpoints)</p>
                <Button variant="secondary" icon={Plus}>Add endpoint</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {showPolicy.appliedTo.map((endpoint) => (
                  <span key={endpoint} className="inline-flex items-center gap-1 px-2 py-1 bg-panel rounded text-body-small text-ink">
                    {endpoint}
                    <button className="text-muted hover:text-ember ml-1">
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Rules */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-label-mono text-muted">RULES ({showPolicy.rules.length})</p>
                <Button variant="secondary" icon={Plus}>Add rule</Button>
              </div>
              <div className="space-y-2">
                {showPolicy.rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-3 bg-panel rounded-sm border border-line"
                  >
                    <div className="flex items-center gap-3">
                      <Toggle checked={rule.enabled} onChange={() => {}} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-body-strong text-ink">{rule.name}</span>
                          <TypeBadge type={rule.type} />
                        </div>
                        <span className="text-body-small text-muted">Action: {rule.action}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        icon={Play}
                        onClick={() => setShowTestRule(true)}
                      >
                        Test
                      </Button>
                      <Button
                        variant="secondary"
                        icon={Settings}
                        onClick={() => setShowEditRule({ rule, policyId: showPolicy.id })}
                      >
                        Configure
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <Card className="bg-panel">
              <div className="grid grid-cols-3 gap-4 p-4">
                <div className="text-center">
                  <p className="text-number-large text-ink">{showPolicy.violationsToday}</p>
                  <p className="text-body-small text-muted">Violations today</p>
                </div>
                <div className="text-center">
                  <p className="text-number-large text-ink">{showPolicy.appliedTo.length}</p>
                  <p className="text-body-small text-muted">Endpoints</p>
                </div>
                <div className="text-center">
                  <p className="text-number-large text-ink">{showPolicy.rules.length}</p>
                  <p className="text-body-small text-muted">Rules</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={() => setShowPolicy(null)}>
          <Button variant="secondary" icon={Copy} onClick={() => console.log("Duplicate")}>
            Duplicate
          </Button>
          <Button variant="primary" onClick={() => setShowPolicy(null)}>
            Save changes
          </Button>
        </ModalFooter>
      </Modal>

      {/* Add Policy Modal */}
      <Modal
        open={showAddPolicy}
        onClose={() => setShowAddPolicy(false)}
        title="Create guardrail policy"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Policy name</label>
            <input
              type="text"
              placeholder="e.g., enterprise-safety"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Description</label>
            <textarea
              placeholder="Describe what this policy protects against..."
              className="w-full h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">ADD RULES</p>
            <div className="space-y-2">
              {guardrailRuleTypes.map((type) => (
                <button
                  key={type.id}
                  className="w-full p-3 rounded-sm border border-line bg-card hover:bg-panel text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{type.name}</p>
                      <p className="text-body-small text-muted">{type.description}</p>
                    </div>
                    <Plus size={16} className="text-muted" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Apply to endpoints</label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {availableEndpoints.map((endpoint) => (
                <label key={endpoint} className="flex items-center gap-3 p-2 hover:bg-panel rounded cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <span className="text-body text-ink">{endpoint}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAddPolicy(false)}>
          <Button variant="primary" onClick={() => setShowAddPolicy(false)}>
            Create policy
          </Button>
        </ModalFooter>
      </Modal>

      {/* Rule Configuration Modal */}
      <Modal
        open={!!showEditRule}
        onClose={() => setShowEditRule(null)}
        title={showEditRule ? `Configure: ${showEditRule.rule.name}` : "Configure rule"}
      >
        {showEditRule && (
          <div className="space-y-6">
            {/* Rule type specific config */}
            {showEditRule.rule.type === "pii" && (
              <>
                <div>
                  <p className="text-label-mono text-muted mb-2">PII TYPES TO DETECT</p>
                  <div className="space-y-2">
                    {piiTypes.map((pii) => (
                      <label key={pii.id} className="flex items-center justify-between p-3 bg-panel rounded-sm cursor-pointer">
                        <div className="flex items-center gap-3">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <div>
                            <span className="text-body text-ink">{pii.name}</span>
                            <span className="text-body-small text-muted ml-2">({pii.detected} detected today)</span>
                          </div>
                        </div>
                        <span className="text-body-small text-healthy">{pii.accuracy}% accuracy</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-body-small text-muted block mb-2">Custom PII pattern (regex)</label>
                  <input
                    type="text"
                    placeholder="e.g., \b[A-Z]{2}\d{6}\b for custom ID format"
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink font-mono text-sm"
                  />
                </div>
              </>
            )}

            {showEditRule.rule.type === "toxicity" && (
              <div>
                <p className="text-label-mono text-muted mb-2">TOXICITY CATEGORIES</p>
                <div className="space-y-3">
                  {toxicityCategories.map((cat) => (
                    <div key={cat.id} className="p-3 bg-panel rounded-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-body text-ink">{cat.name}</span>
                        </div>
                        <span className="text-body-small text-muted">{cat.detected} detected</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-body-small text-muted">Threshold:</span>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          defaultValue={cat.threshold}
                          className="flex-1"
                        />
                        <span className="text-number text-ink w-12">{cat.threshold}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showEditRule.rule.type === "topic" && (
              <>
                <div>
                  <label className="text-body-small text-muted block mb-2">Blocked topics (one per line)</label>
                  <textarea
                    defaultValue="competitor_a\ncompetitor_b\ncompetitor_c"
                    className="w-full h-24 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-2">Allowed topics (whitelist mode)</label>
                  <textarea
                    defaultValue="support\nproduct\nbilling\nshipping"
                    className="w-full h-24 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-2">Confidence threshold</label>
                  <div className="flex items-center gap-3">
                    <input type="range" min="0" max="1" step="0.1" defaultValue="0.7" className="flex-1" />
                    <span className="text-number text-ink w-12">0.7</span>
                  </div>
                </div>
              </>
            )}

            {/* Action configuration */}
            <div>
              <p className="text-label-mono text-muted mb-2">ACTION WHEN DETECTED</p>
              <div className="grid grid-cols-2 gap-2">
                {["block", "redact", "warn", "log"].map((action) => (
                  <label
                    key={action}
                    className={`flex items-center gap-2 p-3 rounded-sm border cursor-pointer ${
                      showEditRule.rule.action === action
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-panel"
                    }`}
                  >
                    <input
                      type="radio"
                      name="action"
                      defaultChecked={showEditRule.rule.action === action}
                      className="rounded-full"
                    />
                    <div>
                      <span className="text-body text-ink capitalize">{action}</span>
                      <p className="text-body-small text-muted">
                        {action === "block" && "Reject the request entirely"}
                        {action === "redact" && "Remove sensitive content"}
                        {action === "warn" && "Allow but flag for review"}
                        {action === "log" && "Allow but log the event"}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="text-body-small text-muted block mb-2">Rule priority</label>
              <input
                type="number"
                defaultValue={1}
                min={1}
                max={100}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">Higher priority rules are evaluated first</p>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setShowEditRule(null)}>
          <Button variant="secondary" icon={Play} onClick={() => setShowTestRule(true)}>
            Test rule
          </Button>
          <Button variant="primary" onClick={() => setShowEditRule(null)}>
            Save configuration
          </Button>
        </ModalFooter>
      </Modal>

      {/* Test Rule Modal */}
      <Modal
        open={showTestRule}
        onClose={() => { setShowTestRule(false); setTestResult(null); setTestText(""); }}
        title="Test rule"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Enter sample text to test</label>
            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="Enter text that might contain PII, toxic content, or trigger the rule..."
              className="w-full h-32 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>

          {testResult && (
            <div className={`p-4 rounded-sm ${testResult.detected ? "bg-ember-tint border border-ember/20" : "bg-healthy/10 border border-healthy/20"}`}>
              <div className="flex items-center gap-2 mb-2">
                {testResult.detected ? (
                  <AlertTriangle size={20} className="text-ember" />
                ) : (
                  <Check size={20} className="text-healthy" />
                )}
                <span className={`text-body-strong ${testResult.detected ? "text-ember" : "text-healthy"}`}>
                  {testResult.detected ? "Detection triggered" : "No detection"}
                </span>
              </div>
              {testResult.detected && testResult.type && (
                <p className="text-body text-ink">
                  Type: {testResult.type}<br />
                  {testResult.details}
                </p>
              )}
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => { setShowTestRule(false); setTestResult(null); setTestText(""); }}>
          <Button variant="primary" icon={Play} onClick={handleTestRule}>
            Run test
          </Button>
        </ModalFooter>
      </Modal>

      {/* Export Modal */}
      <Modal
        open={showExport}
        onClose={() => setShowExport(false)}
        title="Export violations"
      >
        <div className="space-y-6">
          <div>
            <p className="text-label-mono text-muted mb-2">DATE RANGE</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-body-small text-muted block mb-1">From</label>
                <input type="date" className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink" />
              </div>
              <div>
                <label className="text-body-small text-muted block mb-1">To</label>
                <input type="date" className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink" />
              </div>
            </div>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">FORMAT</p>
            <div className="flex gap-2">
              {["CSV", "JSON", "PDF"].map((format) => (
                <label key={format} className="flex-1">
                  <input type="radio" name="format" defaultChecked={format === "CSV"} className="sr-only peer" />
                  <div className="p-3 text-center border border-line rounded-sm cursor-pointer peer-checked:border-ember peer-checked:bg-ember-tint">
                    <span className="text-body text-ink">{format}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">INCLUDE</p>
            <div className="space-y-2">
              {["Full request/response (redacted)", "Rule configuration", "Policy metadata"].map((item) => (
                <label key={item} className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-body text-ink">{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowExport(false)}>
          <Button variant="primary" icon={Download} onClick={() => setShowExport(false)}>
            Export {filteredViolations.length} violations
          </Button>
        </ModalFooter>
      </Modal>

      {/* Alert Configuration Modal */}
      <Modal
        open={showAlertConfig}
        onClose={() => setShowAlertConfig(false)}
        title="Violation alerts"
      >
        <div className="space-y-6">
          <div>
            <p className="text-label-mono text-muted mb-2">ALERT ON</p>
            <div className="space-y-2">
              {[
                { label: "Critical violations", checked: true },
                { label: "High severity violations", checked: true },
                { label: "Jailbreak attempts", checked: true },
                { label: "PII detection threshold exceeded", checked: false },
              ].map((alert) => (
                <label key={alert.label} className="flex items-center justify-between p-3 bg-panel rounded-sm cursor-pointer">
                  <span className="text-body text-ink">{alert.label}</span>
                  <Toggle checked={alert.checked} onChange={() => {}} />
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-label-mono text-muted mb-2">NOTIFICATION CHANNELS</p>
            <div className="space-y-2">
              {["Email", "Slack", "PagerDuty", "Webhook"].map((channel) => (
                <label key={channel} className="flex items-center gap-3 p-3 bg-panel rounded-sm cursor-pointer">
                  <input type="checkbox" defaultChecked={channel !== "PagerDuty" && channel !== "Webhook"} className="rounded" />
                  <span className="text-body text-ink">{channel}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Alert threshold (violations per hour)</label>
            <input
              type="number"
              defaultValue={10}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAlertConfig(false)}>
          <Button variant="primary" onClick={() => setShowAlertConfig(false)}>
            Save alert settings
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
