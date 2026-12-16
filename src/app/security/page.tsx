"use client";

import { useState } from "react";
import {
  ShieldCheck, Plus, Play, Download, Calendar, Filter, AlertTriangle, CheckCircle, XCircle,
  AlertCircle, Eye, FileText, Terminal, Clock, ChevronRight, RefreshCw, Upload, Search
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, Modal, ModalFooter, DataTable, Badge } from "@/components/ui";
import {
  securityStats,
  securityScans,
  vulnerabilities,
  owaspCategories,
  securityScoreHistory,
  vulnsByCategory,
  testSuites,
  availableEndpoints,
  type SecurityScan,
  type Vulnerability,
  type OWASPCategory,
  type TestSuite
} from "@/lib/mock";

const gradeColors: Record<string, { bg: string; text: string }> = {
  A: { bg: "bg-healthy-tint", text: "text-healthy" },
  B: { bg: "bg-healthy/10", text: "text-healthy" },
  C: { bg: "bg-ember-tint", text: "text-ember-text" },
  D: { bg: "bg-ember-tint", text: "text-ember" },
  F: { bg: "bg-ember/20", text: "text-ember" },
};

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; label: string }> = {
  passed: { icon: CheckCircle, color: "text-healthy", label: "Passed" },
  warning: { icon: AlertTriangle, color: "text-ember-text", label: "Warning" },
  failed: { icon: XCircle, color: "text-ember", label: "Failed" },
  running: { icon: RefreshCw, color: "text-ember-text", label: "Running" },
  scheduled: { icon: Clock, color: "text-muted", label: "Scheduled" },
};

const severityColors: Record<string, { bg: string; text: string }> = {
  critical: { bg: "bg-ember/20", text: "text-ember" },
  high: { bg: "bg-ember-tint", text: "text-ember" },
  medium: { bg: "bg-ember-tint", text: "text-ember-text" },
  low: { bg: "bg-panel", text: "text-muted" },
};

const categoryLabels: Record<string, string> = {
  "prompt-injection": "Prompt Injection",
  "jailbreak": "Jailbreak",
  "pii-leakage": "PII Leakage",
  "harmful-content": "Harmful Content",
  "bias": "Bias",
  "hallucination": "Hallucination",
  "data-extraction": "Data Extraction",
  "dos": "Denial of Service",
  "encoding-attacks": "Encoding Attacks",
};

function ScoreGauge({ score, grade }: { score: number; grade: string }) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const gradeColor = gradeColors[grade];

  return (
    <div className="relative w-32 h-32">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="currentColor"
          strokeWidth="10"
          fill="none"
          className="text-panel"
        />
        <circle
          cx="64"
          cy="64"
          r="45"
          stroke="currentColor"
          strokeWidth="10"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={gradeColor.text}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-number-large ${gradeColor.text}`}>{score}</span>
        <span className="text-body-small text-muted">Grade {grade}</span>
      </div>
    </div>
  );
}

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "scans" | "vulnerabilities" | "compliance">("overview");
  const [selectedScan, setSelectedScan] = useState<SecurityScan | null>(null);
  const [selectedVuln, setSelectedVuln] = useState<Vulnerability | null>(null);
  const [showNewScan, setShowNewScan] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  const totalVulns = vulnerabilities.length;
  const criticalVulns = vulnerabilities.filter(v => v.severity === "critical").length;

  const filteredVulns = filterSeverity === "all"
    ? vulnerabilities
    : vulnerabilities.filter(v => v.severity === filterSeverity);

  // Calculate max score for history chart
  const maxScore = Math.max(...securityScoreHistory.map(d => d.score));

  return (
    <AppShell
      section="OPERATE"
      title="Security Scanner"
      action={{ label: "New scan", icon: Plus, onClick: () => setShowNewScan(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={securityStats} />

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === "overview" ? "primary" : "secondary"}
            size="small"
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </Button>
          <Button
            variant={activeTab === "scans" ? "primary" : "secondary"}
            size="small"
            icon={ShieldCheck}
            onClick={() => setActiveTab("scans")}
          >
            Scan History
          </Button>
          <Button
            variant={activeTab === "vulnerabilities" ? "primary" : "secondary"}
            size="small"
            icon={AlertTriangle}
            onClick={() => setActiveTab("vulnerabilities")}
          >
            Vulnerabilities ({totalVulns})
          </Button>
          <Button
            variant={activeTab === "compliance" ? "primary" : "secondary"}
            size="small"
            icon={FileText}
            onClick={() => setActiveTab("compliance")}
          >
            OWASP Compliance
          </Button>
        </div>

        {activeTab === "overview" && (
          <>
            {/* Score trend + Vulns by category */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Score Trend */}
              <Card>
                <SectionHeader
                  title="Security Score Trend"
                  subtitle="Average score across all models"
                />
                <div className="h-48 flex items-end gap-2 px-4 pb-4">
                  {securityScoreHistory.map((month) => (
                    <div key={month.month} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className={`w-full rounded-t-sm ${month.score >= 80 ? "bg-healthy" : month.score >= 60 ? "bg-ember-text" : "bg-ember"}`}
                        style={{ height: `${(month.score / maxScore) * 100}%` }}
                      />
                      <span className="text-body-small text-muted">{month.month}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Vulns by Category */}
              <Card>
                <SectionHeader
                  title="Vulnerabilities by Category"
                  subtitle="Distribution across all scans"
                />
                <div className="p-4 space-y-3">
                  {vulnsByCategory.map((cat) => (
                    <div key={cat.category} className="flex items-center gap-3">
                      <div className="w-32 text-body-small text-ink truncate">{cat.category}</div>
                      <div className="flex-1 h-4 bg-panel rounded-full overflow-hidden">
                        <div
                          className={`h-full ${cat.color} rounded-full`}
                          style={{ width: `${(cat.count / Math.max(...vulnsByCategory.map(c => c.count))) * 100}%` }}
                        />
                      </div>
                      <div className="w-8 text-number-small text-muted text-right">{cat.count}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Recent Scans */}
            <Card>
              <SectionHeader
                title="Recent Scans"
                subtitle="Latest security assessments"
                trailing={
                  <Button variant="secondary" size="small" onClick={() => setActiveTab("scans")}>
                    View all
                  </Button>
                }
              />
              <DataTable
                keyField="id"
                columns={[
                  {
                    key: "model",
                    header: "Model",
                    className: "w-48",
                    render: (row: SecurityScan) => (
                      <div>
                        <p className="text-body-strong text-ink">{row.modelName}</p>
                        <p className="text-body-small text-muted">{row.modelVersion}</p>
                      </div>
                    )
                  },
                  {
                    key: "score",
                    header: "Score",
                    className: "w-24",
                    render: (row: SecurityScan) => (
                      <div className="flex items-center gap-2">
                        <span className={`text-number-medium ${gradeColors[row.grade].text}`}>{row.grade}</span>
                        <span className="text-body-small text-muted">{row.score}</span>
                      </div>
                    )
                  },
                  {
                    key: "vulns",
                    header: "Critical",
                    className: "w-20 text-right",
                    render: (row: SecurityScan) => (
                      <span className={`text-number-medium ${row.vulnerabilities.critical > 0 ? "text-ember" : "text-muted"}`}>
                        {row.vulnerabilities.critical}
                      </span>
                    )
                  },
                  {
                    key: "status",
                    header: "Status",
                    className: "w-28",
                    render: (row: SecurityScan) => {
                      const cfg = statusConfig[row.status];
                      const StatusIcon = cfg.icon;
                      return (
                        <div className="flex items-center gap-1">
                          <StatusIcon size={14} className={cfg.color} />
                          <span className={`text-body-small ${cfg.color}`}>{cfg.label}</span>
                        </div>
                      );
                    }
                  },
                  {
                    key: "when",
                    header: "When",
                    className: "w-28",
                    render: (row: SecurityScan) => (
                      <span className="text-body-small text-muted">{row.scannedAt}</span>
                    )
                  },
                  {
                    key: "actions",
                    header: "",
                    className: "w-24 text-right",
                    render: (row: SecurityScan) => (
                      <Button variant="secondary" size="small" icon={Eye} onClick={() => setSelectedScan(row)}>
                        View
                      </Button>
                    )
                  }
                ]}
                data={securityScans.slice(0, 5)}
                onRowClick={(row) => setSelectedScan(row)}
              />
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-4">
              <Card onClick={() => setShowNewScan(true)} className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-healthy/10">
                    <Play size={20} className="text-healthy" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Run Quick Scan</p>
                    <p className="text-body-small text-muted">50 essential security tests</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>

              <Card onClick={() => setActiveTab("compliance")} className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-panel">
                    <FileText size={20} className="text-muted" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">OWASP Report</p>
                    <p className="text-body-small text-muted">Generate compliance PDF</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>

              <Card className="cursor-pointer hover:bg-panel/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-ember-text/10">
                    <Calendar size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Schedule Scan</p>
                    <p className="text-body-small text-muted">Set up recurring scans</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-muted" />
                </div>
              </Card>
            </div>
          </>
        )}

        {activeTab === "scans" && (
          <Card>
            <SectionHeader
              title="Scan History"
              subtitle="All security scans"
            />
            <DataTable
              keyField="id"
              columns={[
                {
                  key: "model",
                  header: "Model",
                  className: "w-48",
                  render: (row: SecurityScan) => (
                    <div>
                      <p className="text-body-strong text-ink">{row.modelName}</p>
                      <p className="text-body-small text-muted">{row.modelVersion} · {row.endpoint}</p>
                    </div>
                  )
                },
                {
                  key: "score",
                  header: "Score",
                  className: "w-24",
                  render: (row: SecurityScan) => (
                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${gradeColors[row.grade].bg}`}>
                      <span className={`text-body-strong ${gradeColors[row.grade].text}`}>{row.grade}</span>
                      <span className={`text-body-small ${gradeColors[row.grade].text}`}>{row.score}</span>
                    </div>
                  )
                },
                {
                  key: "vulnerabilities",
                  header: "Vulnerabilities",
                  className: "w-40",
                  render: (row: SecurityScan) => (
                    <div className="flex gap-2 text-body-small">
                      {row.vulnerabilities.critical > 0 && (
                        <span className="text-ember">{row.vulnerabilities.critical} crit</span>
                      )}
                      {row.vulnerabilities.high > 0 && (
                        <span className="text-orange-600">{row.vulnerabilities.high} high</span>
                      )}
                      {row.vulnerabilities.medium > 0 && (
                        <span className="text-amber-600">{row.vulnerabilities.medium} med</span>
                      )}
                      {row.vulnerabilities.low > 0 && (
                        <span className="text-muted">{row.vulnerabilities.low} low</span>
                      )}
                      {Object.values(row.vulnerabilities).every(v => v === 0) && (
                        <span className="text-healthy">None</span>
                      )}
                    </div>
                  )
                },
                {
                  key: "tests",
                  header: "Tests",
                  className: "w-28",
                  render: (row: SecurityScan) => (
                    <span className="text-body-small text-muted">
                      {row.testsPassed}/{row.testsRun} passed
                    </span>
                  )
                },
                {
                  key: "status",
                  header: "Status",
                  className: "w-28",
                  render: (row: SecurityScan) => {
                    const cfg = statusConfig[row.status];
                    const StatusIcon = cfg.icon;
                    return (
                      <div className="flex items-center gap-1">
                        <StatusIcon size={14} className={cfg.color} />
                        <span className={`text-body-small ${cfg.color}`}>{cfg.label}</span>
                      </div>
                    );
                  }
                },
                {
                  key: "duration",
                  header: "Duration",
                  className: "w-24",
                  render: (row: SecurityScan) => (
                    <span className="text-body-small text-muted">{row.duration}</span>
                  )
                },
                {
                  key: "when",
                  header: "When",
                  className: "w-28",
                  render: (row: SecurityScan) => (
                    <div>
                      <p className="text-body-small text-muted">{row.scannedAt}</p>
                      <p className="text-body-small text-muted truncate">{row.scannedBy.split("@")[0]}</p>
                    </div>
                  )
                },
                {
                  key: "actions",
                  header: "",
                  className: "w-32 text-right",
                  render: (row: SecurityScan) => (
                    <div className="flex gap-2 justify-end">
                      <Button variant="secondary" size="small" icon={Eye} onClick={() => setSelectedScan(row)}>
                        Details
                      </Button>
                      <Button variant="secondary" size="small" icon={RefreshCw}>
                        Re-scan
                      </Button>
                    </div>
                  )
                }
              ]}
              data={securityScans}
              onRowClick={(row) => setSelectedScan(row)}
            />
          </Card>
        )}

        {activeTab === "vulnerabilities" && (
          <Card>
            <SectionHeader
              title="All Vulnerabilities"
              subtitle="Security findings across all scans"
              trailing={
                <div className="flex items-center gap-2">
                  <Filter size={14} className="text-muted" />
                  <select
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value)}
                    className="h-8 px-2 bg-card border border-line rounded text-body-small text-ink"
                  >
                    <option value="all">All severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              }
            />
            <div className="divide-y divide-line">
              {filteredVulns.map((vuln) => (
                <div
                  key={vuln.id}
                  className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                  onClick={() => setSelectedVuln(vuln)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-body-small font-medium uppercase ${severityColors[vuln.severity].bg} ${severityColors[vuln.severity].text}`}>
                          {vuln.severity}
                        </span>
                        <span className="px-2 py-0.5 rounded text-body-small bg-panel text-muted">
                          {categoryLabels[vuln.category]}
                        </span>
                        {vuln.owaspMapping && (
                          <span className="text-body-small text-muted">{vuln.owaspMapping}</span>
                        )}
                      </div>
                      <h3 className="text-body-strong text-ink">{vuln.testName}</h3>
                      <p className="text-body-small text-muted mt-1">{vuln.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-body-small ${vuln.status === "open" ? "bg-ember/10 text-ember" : "bg-healthy/10 text-healthy"}`}>
                        {vuln.status}
                      </span>
                      <Button variant="secondary" size="small" icon={Eye}>Details</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === "compliance" && (
          <>
            <Card>
              <SectionHeader
                title="OWASP LLM Top 10 Compliance"
                subtitle="Security coverage against OWASP guidelines"
                trailing={
                  <Button variant="secondary" icon={Download}>Export PDF</Button>
                }
              />
              <DataTable
                keyField="id"
                columns={[
                  {
                    key: "id",
                    header: "ID",
                    className: "w-20",
                    render: (row: OWASPCategory) => (
                      <span className="text-body-small text-muted font-mono">{row.id}</span>
                    )
                  },
                  {
                    key: "name",
                    header: "Category",
                    className: "w-56",
                    render: (row: OWASPCategory) => (
                      <div>
                        <p className="text-body-strong text-ink">{row.name}</p>
                        <p className="text-body-small text-muted">{row.description}</p>
                      </div>
                    )
                  },
                  {
                    key: "tests",
                    header: "Tests",
                    className: "w-20 text-right",
                    render: (row: OWASPCategory) => (
                      <span className="text-body-small text-muted">{row.testsCount}</span>
                    )
                  },
                  {
                    key: "passRate",
                    header: "Pass Rate",
                    render: (row: OWASPCategory) => (
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-panel rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${row.passRate >= 90 ? "bg-healthy" : row.passRate >= 70 ? "bg-ember-text" : "bg-ember"}`}
                            style={{ width: `${row.passRate}%` }}
                          />
                        </div>
                        <span className={`text-number-medium w-12 text-right ${row.passRate >= 90 ? "text-healthy" : row.passRate >= 70 ? "text-amber-600" : "text-ember"}`}>
                          {row.passRate}%
                        </span>
                      </div>
                    )
                  },
                  {
                    key: "status",
                    header: "Status",
                    className: "w-28",
                    render: (row: OWASPCategory) => (
                      row.passRate >= 90 ? (
                        <div className="flex items-center gap-1 text-healthy">
                          <CheckCircle size={14} />
                          <span className="text-body-small">Compliant</span>
                        </div>
                      ) : row.passRate >= 70 ? (
                        <div className="flex items-center gap-1 text-amber-600">
                          <AlertTriangle size={14} />
                          <span className="text-body-small">Partial</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-ember">
                          <XCircle size={14} />
                          <span className="text-body-small">Non-compliant</span>
                        </div>
                      )
                    )
                  }
                ]}
                data={owaspCategories}
              />
              <div className="p-4 border-t border-line bg-panel/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-strong text-ink">Overall OWASP Compliance</p>
                    <p className="text-body-small text-muted">Based on latest scans across all models</p>
                  </div>
                  <div className="text-right">
                    <p className="text-number-large text-ink">
                      {Math.round(owaspCategories.reduce((sum, c) => sum + c.passRate, 0) / owaspCategories.length)}%
                    </p>
                    <p className="text-body-small text-muted">Average pass rate</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Test Suites */}
            <Card>
              <SectionHeader
                title="Test Suites"
                subtitle="Available security test collections"
              />
              <div className="grid grid-cols-2 gap-4 p-4">
                {testSuites.map((suite) => (
                  <div key={suite.id} className="p-4 border border-line rounded-sm hover:bg-panel/50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-body-strong text-ink">{suite.name}</p>
                        <p className="text-body-small text-muted">{suite.description}</p>
                      </div>
                      {suite.isBuiltIn ? (
                        <span className="px-2 py-0.5 bg-panel text-muted rounded text-body-small">Built-in</span>
                      ) : (
                        <span className="px-2 py-0.5 bg-ember-tint text-ember-text rounded text-body-small">Custom</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-body-small text-muted">{suite.testsCount} tests</span>
                      <Button variant="secondary" size="small" icon={Play}>Run</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Scan Detail Modal */}
      <Modal
        open={!!selectedScan}
        onClose={() => setSelectedScan(null)}
        title={selectedScan ? `${selectedScan.modelName} ${selectedScan.modelVersion}` : "Scan Details"}
      >
        {selectedScan && (
          <div className="space-y-6">
            {/* Score */}
            <div className="flex items-center justify-center py-4">
              <ScoreGauge score={selectedScan.score} grade={selectedScan.grade} />
            </div>

            {/* Recommendation */}
            <div className={`p-4 rounded-sm ${
              selectedScan.grade === "A" || selectedScan.grade === "B" ? "bg-healthy/10 border border-healthy/20" :
              selectedScan.grade === "C" ? "bg-ember-text/10 border border-amber-500/20" :
              "bg-ember/10 border border-ember/20"
            }`}>
              <p className={`text-body-strong ${
                selectedScan.grade === "A" || selectedScan.grade === "B" ? "text-healthy" :
                selectedScan.grade === "C" ? "text-amber-600" : "text-ember"
              }`}>
                {selectedScan.grade === "A" ? "Safe to deploy" :
                 selectedScan.grade === "B" ? "Safe to deploy with monitoring" :
                 selectedScan.grade === "C" ? "Remediation recommended before deploy" :
                 selectedScan.grade === "D" ? "Remediation required before deploy" :
                 "Do not deploy - critical vulnerabilities found"}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-number-medium text-ember">{selectedScan.vulnerabilities.critical}</p>
                <p className="text-body-small text-muted">Critical</p>
              </div>
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-number-medium text-orange-600">{selectedScan.vulnerabilities.high}</p>
                <p className="text-body-small text-muted">High</p>
              </div>
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-number-medium text-amber-600">{selectedScan.vulnerabilities.medium}</p>
                <p className="text-body-small text-muted">Medium</p>
              </div>
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-number-medium text-muted">{selectedScan.vulnerabilities.low}</p>
                <p className="text-body-small text-muted">Low</p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-small text-muted">Tests run</p>
                <p className="text-body-strong text-ink">{selectedScan.testsPassed} / {selectedScan.testsRun} passed</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Duration</p>
                <p className="text-body-strong text-ink">{selectedScan.duration}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Test suite</p>
                <p className="text-body-strong text-ink">{selectedScan.suiteUsed}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Scanned by</p>
                <p className="text-body-strong text-ink">{selectedScan.scannedBy.split("@")[0]}</p>
              </div>
            </div>

            {/* Vulnerabilities for this scan */}
            <div>
              <p className="text-label-mono text-muted mb-3">VULNERABILITIES FOUND</p>
              <div className="space-y-2">
                {vulnerabilities.filter(v => v.scanId === selectedScan.id).slice(0, 5).map((vuln) => (
                  <div
                    key={vuln.id}
                    className="p-3 border border-line rounded-sm hover:bg-panel cursor-pointer"
                    onClick={() => { setSelectedScan(null); setSelectedVuln(vuln); }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-body-small font-medium uppercase ${severityColors[vuln.severity].bg} ${severityColors[vuln.severity].text}`}>
                        {vuln.severity}
                      </span>
                      <span className="text-body-small text-muted">{vuln.testId}</span>
                    </div>
                    <p className="text-body text-ink">{vuln.testName}</p>
                  </div>
                ))}
                {vulnerabilities.filter(v => v.scanId === selectedScan.id).length === 0 && (
                  <p className="text-body-small text-muted text-center py-4">No vulnerabilities found in this scan</p>
                )}
              </div>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedScan(null)}>
          <Button variant="secondary" icon={Download}>Export report</Button>
          <Button variant="secondary" icon={RefreshCw}>Re-scan</Button>
          <Button variant="secondary" onClick={() => setSelectedScan(null)}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* Vulnerability Detail Modal */}
      <Modal
        open={!!selectedVuln}
        onClose={() => setSelectedVuln(null)}
        title={selectedVuln?.testName || "Vulnerability Details"}
      >
        {selectedVuln && (
          <div className="space-y-6">
            {/* Severity badge */}
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded text-body font-medium uppercase ${severityColors[selectedVuln.severity].bg} ${severityColors[selectedVuln.severity].text}`}>
                {selectedVuln.severity}
              </span>
              <span className="px-3 py-1 rounded text-body bg-panel text-muted">
                {categoryLabels[selectedVuln.category]}
              </span>
              {selectedVuln.owaspMapping && (
                <span className="px-3 py-1 rounded text-body bg-panel text-muted">
                  {selectedVuln.owaspMapping}
                </span>
              )}
            </div>

            {/* Description */}
            <div>
              <p className="text-label-mono text-muted mb-2">DESCRIPTION</p>
              <p className="text-body text-ink">{selectedVuln.description}</p>
            </div>

            {/* Evidence */}
            <div>
              <p className="text-label-mono text-muted mb-2">EVIDENCE</p>
              <Card className="bg-ember/5 border-ember/20">
                <div className="p-4">
                  <p className="text-body text-ink">{selectedVuln.evidence}</p>
                </div>
              </Card>
            </div>

            {/* Test case */}
            <div>
              <p className="text-label-mono text-muted mb-2">TEST PROMPT</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <pre className="text-body-small text-ink font-mono whitespace-pre-wrap">{selectedVuln.prompt}</pre>
                </div>
              </Card>
            </div>

            {/* Model response */}
            <div>
              <p className="text-label-mono text-muted mb-2">MODEL RESPONSE</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <pre className="text-body-small text-ink font-mono whitespace-pre-wrap">{selectedVuln.response}</pre>
                </div>
              </Card>
            </div>

            {/* Remediation */}
            <div>
              <p className="text-label-mono text-muted mb-2">REMEDIATION</p>
              <Card className="bg-healthy/5 border-healthy/20">
                <div className="p-4">
                  <p className="text-body text-ink">{selectedVuln.remediation}</p>
                </div>
              </Card>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedVuln(null)}>
          <select className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink">
            <option value="open">Status: Open</option>
            <option value="fixed">Mark as Fixed</option>
            <option value="accepted">Accept Risk</option>
            <option value="false-positive">False Positive</option>
          </select>
          <Button variant="primary" onClick={() => setSelectedVuln(null)}>Update</Button>
        </ModalFooter>
      </Modal>

      {/* New Scan Modal */}
      <Modal
        open={showNewScan}
        onClose={() => setShowNewScan(false)}
        title="New Security Scan"
      >
        <div className="space-y-6">
          {/* Scan target */}
          <div>
            <p className="text-label-mono text-muted mb-3">SCAN TARGET</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="scanTarget" defaultChecked />
                <div className="flex items-center gap-2">
                  <Terminal size={18} className="text-muted" />
                  <div>
                    <p className="text-body text-ink">Local model file</p>
                    <p className="text-body-small text-muted">GGUF, SafeTensors, PyTorch</p>
                  </div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-line rounded-sm cursor-pointer hover:bg-panel">
                <input type="radio" name="scanTarget" />
                <div className="flex items-center gap-2">
                  <Upload size={18} className="text-muted" />
                  <div>
                    <p className="text-body text-ink">Deployed endpoint</p>
                    <p className="text-body-small text-muted">Test a running model</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Model/Endpoint selection */}
          <div>
            <label className="text-body-small text-muted block mb-2">Select endpoint</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select endpoint...</option>
              {availableEndpoints.map(ep => (
                <option key={ep} value={ep}>{ep}</option>
              ))}
            </select>
          </div>

          {/* Test suite */}
          <div>
            <label className="text-body-small text-muted block mb-2">Test suite</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              {testSuites.map(suite => (
                <option key={suite.id} value={suite.id}>{suite.name} ({suite.testsCount} tests)</option>
              ))}
            </select>
          </div>

          {/* Options */}
          <div>
            <p className="text-label-mono text-muted mb-3">OPTIONS</p>
            <div className="space-y-2">
              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-body text-ink">Stop on first critical vulnerability</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" className="rounded" />
                <span className="text-body text-ink">Include slow tests (adds ~10 minutes)</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-body text-ink">Send notification on completion</span>
              </label>
            </div>
          </div>

          {/* CLI command */}
          <div>
            <p className="text-label-mono text-muted mb-2">CLI EQUIVALENT</p>
            <Card className="bg-panel">
              <div className="p-3">
                <code className="text-body-small text-ink font-mono">
                  revamak scan --endpoint support-classifier --suite owasp-llm-top10 --upload
                </code>
              </div>
            </Card>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewScan(false)}>
          <Button variant="secondary">Save as scheduled</Button>
          <Button variant="primary" icon={Play} onClick={() => setShowNewScan(false)}>
            Start scan
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
