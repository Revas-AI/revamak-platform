"use client";

import { useState } from "react";
import { FileText, Plus, GitBranch, Clock, Play, Eye, Copy, Trash2, Upload, Download, Check, ArrowRight, History } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, StatGrid, Modal, ModalFooter, Toggle, SegmentedControl } from "@/components/ui";
import {
  promptRegistryStats,
  prompts,
  availableEndpoints,
  type Prompt,
  type PromptVersion
} from "@/lib/mock";

const statusColors: Record<string, string> = {
  production: "bg-healthy-tint text-healthy",
  testing: "bg-ember-tint text-ember-text",
  draft: "bg-panel text-muted",
  archived: "bg-panel text-subtle",
};

const tabs = [
  { value: "all", label: "All" },
  { value: "production", label: "Production" },
  { value: "testing", label: "Testing" },
  { value: "draft", label: "Drafts" },
];

export default function PromptsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [showPrompt, setShowPrompt] = useState<Prompt | null>(null);
  const [showVersion, setShowVersion] = useState<{ prompt: Prompt; version: PromptVersion } | null>(null);
  const [showNewPrompt, setShowNewPrompt] = useState(false);
  const [showCompare, setShowCompare] = useState<{ prompt: Prompt; v1: PromptVersion; v2: PromptVersion } | null>(null);
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);

  const filteredPrompts = prompts.filter(p => {
    if (activeTab === "all") return true;
    return p.versions.some(v => v.status === activeTab);
  });

  const allVersions = prompts.flatMap(p => p.versions.map(v => ({ ...v, promptName: p.name, promptId: p.id })));
  const recentVersions = allVersions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const handleCompare = () => {
    if (selectedVersions.length === 2 && showPrompt) {
      const v1 = showPrompt.versions.find(v => v.id === selectedVersions[0]);
      const v2 = showPrompt.versions.find(v => v.id === selectedVersions[1]);
      if (v1 && v2) {
        setShowCompare({ prompt: showPrompt, v1, v2 });
      }
    }
  };

  const toggleVersionSelect = (versionId: string) => {
    setSelectedVersions(prev => {
      if (prev.includes(versionId)) {
        return prev.filter(id => id !== versionId);
      }
      if (prev.length >= 2) {
        return [prev[1], versionId];
      }
      return [...prev, versionId];
    });
  };

  return (
    <AppShell
      section="OPTIMIZE"
      title="Prompt Registry"
      action={{ label: "New prompt", icon: Plus, onClick: () => setShowNewPrompt(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={promptRegistryStats} />

        {/* Prompts list + Recent activity */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 xl:gap-6">
          {/* Prompts list */}
          <Card>
            <SectionHeader
              title="Prompts"
              subtitle="Version-controlled prompt templates"
              trailing={
                <div className="flex items-center gap-2">
                  <SegmentedControl options={tabs} value={activeTab} onChange={setActiveTab} />
                  <Button variant="secondary" icon={Upload}>Import</Button>
                </div>
              }
            />
            <div className="divide-y divide-line">
              {filteredPrompts.map((prompt) => {
                const prodVersion = prompt.versions.find(v => v.status === "production");
                const testingVersion = prompt.versions.find(v => v.status === "testing");

                return (
                  <div
                    key={prompt.id}
                    className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                    onClick={() => setShowPrompt(prompt)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-panel flex items-center justify-center">
                          <FileText size={20} className="text-muted" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-body-strong text-ink">{prompt.name}</h3>
                            <Badge tone="healthy">{prompt.currentVersion}</Badge>
                            {testingVersion && (
                              <Badge tone="neutral">{testingVersion.version} testing</Badge>
                            )}
                          </div>
                          <p className="text-body-small text-muted mb-2">{prompt.description}</p>
                          <div className="flex items-center gap-4 text-body-small text-muted">
                            <span>{prompt.endpoint}</span>
                            <span>·</span>
                            <span>{prompt.versions.length} versions</span>
                            <span>·</span>
                            <span>Deployed {prompt.lastDeployed}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {prodVersion && (
                          <>
                            <p className="text-number-medium text-healthy">{prodVersion.qualityScore}%</p>
                            <p className="text-body-small text-muted">quality</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recent activity */}
          <Card>
            <SectionHeader
              title="Recent versions"
              subtitle="Latest prompt changes"
            />
            <ListRowGroup>
              {recentVersions.map((version) => (
                <ListRow
                  key={version.id}
                  title={
                    <span className="inline-flex items-center gap-2">
                      <span>{version.promptName}</span>
                      <Badge tone="neutral">{version.version}</Badge>
                    </span>
                  }
                  meta={`${version.createdBy} · ${version.createdAt}`}
                  trailing={
                    <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[version.status]}`}>
                      {version.status}
                    </span>
                  }
                />
              ))}
            </ListRowGroup>
          </Card>
        </div>
      </div>

      {/* Prompt Detail Modal */}
      <Modal
        open={!!showPrompt}
        onClose={() => { setShowPrompt(null); setSelectedVersions([]); }}
        title={showPrompt?.name || "Prompt"}
      >
        {showPrompt && (
          <div className="space-y-6">
            {/* Header */}
            <div>
              <p className="text-body text-muted mb-2">{showPrompt.description}</p>
              <div className="flex flex-wrap gap-2">
                {showPrompt.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-panel rounded text-body-small text-muted">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Current production */}
            {(() => {
              const prodVersion = showPrompt.versions.find(v => v.status === "production");
              if (!prodVersion) return null;
              return (
                <Card className="bg-healthy/5 border-healthy/20">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Check size={16} className="text-healthy" />
                        <span className="text-body-strong text-ink">Production: {prodVersion.version}</span>
                      </div>
                      <Button variant="secondary" icon={Eye} onClick={() => setShowVersion({ prompt: showPrompt, version: prodVersion })}>
                        View
                      </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-number-medium text-ink">{prodVersion.qualityScore}%</p>
                        <p className="text-body-small text-muted">Quality</p>
                      </div>
                      <div>
                        <p className="text-number-medium text-ink">{prodVersion.avgLatency}ms</p>
                        <p className="text-body-small text-muted">Latency</p>
                      </div>
                      <div>
                        <p className="text-number-medium text-ink">${prodVersion.avgCost?.toFixed(4)}</p>
                        <p className="text-body-small text-muted">Avg cost</p>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })()}

            {/* Version history */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-label-mono text-muted">VERSION HISTORY ({showPrompt.versions.length})</p>
                {selectedVersions.length === 2 && (
                  <Button variant="secondary" icon={GitBranch} onClick={handleCompare}>
                    Compare selected
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                {showPrompt.versions.map((version) => (
                  <div
                    key={version.id}
                    className={`flex items-center justify-between p-3 rounded-sm border transition-all cursor-pointer ${
                      selectedVersions.includes(version.id)
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-panel hover:bg-card"
                    }`}
                    onClick={() => toggleVersionSelect(version.id)}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedVersions.includes(version.id)}
                        onChange={() => {}}
                        className="rounded"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-body-strong text-ink">{version.version}</span>
                          <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[version.status]}`}>
                            {version.status}
                          </span>
                        </div>
                        <p className="text-body-small text-muted">{version.changeDescription}</p>
                        <p className="text-body-small text-muted">{version.createdBy} · {version.createdAt}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {version.qualityScore && (
                        <span className="text-number text-muted">{version.qualityScore}%</span>
                      )}
                      <Button
                        variant="secondary"
                        icon={Eye}
                        onClick={(e) => { e.stopPropagation(); setShowVersion({ prompt: showPrompt, version }); }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => { setShowPrompt(null); setSelectedVersions([]); }}>
          <Button variant="secondary" icon={Plus}>New version</Button>
          <Button variant="primary" onClick={() => { setShowPrompt(null); setSelectedVersions([]); }}>
            Done
          </Button>
        </ModalFooter>
      </Modal>

      {/* Version Detail Modal */}
      <Modal
        open={!!showVersion}
        onClose={() => setShowVersion(null)}
        title={showVersion ? `${showVersion.prompt.name} · ${showVersion.version.version}` : "Version"}
      >
        {showVersion && (
          <div className="space-y-6">
            {/* Status and metadata */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[showVersion.version.status]}`}>
                  {showVersion.version.status}
                </span>
                <span className="text-body-small text-muted">
                  Created by {showVersion.version.createdBy} on {showVersion.version.createdAt}
                </span>
              </div>
              {showVersion.version.status !== "production" && (
                <Button variant="primary" icon={ArrowRight}>
                  Deploy to production
                </Button>
              )}
            </div>

            {/* Change description */}
            <Card className="bg-panel">
              <div className="p-4">
                <p className="text-label-mono text-muted mb-1">CHANGE DESCRIPTION</p>
                <p className="text-body text-ink">{showVersion.version.changeDescription}</p>
              </div>
            </Card>

            {/* Prompt content */}
            <div>
              <p className="text-label-mono text-muted mb-2">PROMPT CONTENT</p>
              <pre className="p-4 bg-panel border border-line rounded-sm text-body-small text-ink font-mono whitespace-pre-wrap overflow-x-auto">
                {showVersion.version.content}
              </pre>
            </div>

            {/* Variables */}
            <div>
              <p className="text-label-mono text-muted mb-2">VARIABLES ({showVersion.version.variables.length})</p>
              <div className="flex flex-wrap gap-2">
                {showVersion.version.variables.map(v => (
                  <span key={v} className="px-2 py-1 bg-panel text-muted rounded text-body-small font-mono">
                    {`{{${v}}}`}
                  </span>
                ))}
              </div>
            </div>

            {/* Metrics */}
            {showVersion.version.qualityScore && (
              <div>
                <p className="text-label-mono text-muted mb-2">PERFORMANCE METRICS</p>
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-panel">
                    <div className="p-3 text-center">
                      <p className="text-number-large text-ink">{showVersion.version.qualityScore}%</p>
                      <p className="text-body-small text-muted">Quality score</p>
                    </div>
                  </Card>
                  <Card className="bg-panel">
                    <div className="p-3 text-center">
                      <p className="text-number-large text-ink">{showVersion.version.avgLatency}ms</p>
                      <p className="text-body-small text-muted">Avg latency</p>
                    </div>
                  </Card>
                  <Card className="bg-panel">
                    <div className="p-3 text-center">
                      <p className="text-number-large text-ink">${showVersion.version.avgCost?.toFixed(4)}</p>
                      <p className="text-body-small text-muted">Avg cost</p>
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setShowVersion(null)}>
          <Button variant="secondary" icon={Copy}>Duplicate</Button>
          <Button variant="secondary" icon={Play}>Test</Button>
          <Button variant="primary" onClick={() => setShowVersion(null)}>Done</Button>
        </ModalFooter>
      </Modal>

      {/* Compare Versions Modal */}
      <Modal
        open={!!showCompare}
        onClose={() => setShowCompare(null)}
        title="Compare versions"
      >
        {showCompare && (
          <div className="space-y-6">
            {/* Header */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-body-strong text-ink">{showCompare.v1.version}</p>
                <p className="text-body-small text-muted">{showCompare.v1.status}</p>
              </div>
              <div className="p-3 bg-panel rounded-sm text-center">
                <p className="text-body-strong text-ink">{showCompare.v2.version}</p>
                <p className="text-body-small text-muted">{showCompare.v2.status}</p>
              </div>
            </div>

            {/* Metrics comparison */}
            <div>
              <p className="text-label-mono text-muted mb-2">METRICS COMPARISON</p>
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-panel">
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Quality</span>
                      <span className="text-number text-ink">{showCompare.v1.qualityScore || "—"}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Latency</span>
                      <span className="text-number text-ink">{showCompare.v1.avgLatency || "—"}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Cost</span>
                      <span className="text-number text-ink">${showCompare.v1.avgCost?.toFixed(4) || "—"}</span>
                    </div>
                  </div>
                </Card>
                <Card className="bg-panel">
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Quality</span>
                      <span className={`text-number ${(showCompare.v2.qualityScore || 0) > (showCompare.v1.qualityScore || 0) ? "text-healthy" : "text-ink"}`}>
                        {showCompare.v2.qualityScore || "—"}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Latency</span>
                      <span className={`text-number ${(showCompare.v2.avgLatency || 0) < (showCompare.v1.avgLatency || 0) ? "text-healthy" : "text-ink"}`}>
                        {showCompare.v2.avgLatency || "—"}ms
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-body-small text-muted">Cost</span>
                      <span className={`text-number ${(showCompare.v2.avgCost || 0) < (showCompare.v1.avgCost || 0) ? "text-healthy" : "text-ink"}`}>
                        ${showCompare.v2.avgCost?.toFixed(4) || "—"}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {/* Content comparison */}
            <div>
              <p className="text-label-mono text-muted mb-2">PROMPT CONTENT</p>
              <div className="grid grid-cols-2 gap-4">
                <pre className="p-3 bg-panel border border-line rounded-sm text-xs font-mono whitespace-pre-wrap overflow-auto max-h-48">
                  {showCompare.v1.content}
                </pre>
                <pre className="p-3 bg-panel border border-line rounded-sm text-xs font-mono whitespace-pre-wrap overflow-auto max-h-48">
                  {showCompare.v2.content}
                </pre>
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setShowCompare(null)}>
          <Button variant="primary" onClick={() => setShowCompare(null)}>Done</Button>
        </ModalFooter>
      </Modal>

      {/* New Prompt Modal */}
      <Modal
        open={showNewPrompt}
        onClose={() => setShowNewPrompt(false)}
        title="Create new prompt"
      >
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Prompt name</label>
            <input
              type="text"
              placeholder="e.g., customer-sentiment-analyzer"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Description</label>
            <textarea
              placeholder="What does this prompt do?"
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
            <label className="text-body-small text-muted block mb-2">Prompt content</label>
            <textarea
              placeholder="Enter your prompt template. Use {{variable_name}} for dynamic values."
              className="w-full h-40 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none font-mono text-sm"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Tags</label>
            <input
              type="text"
              placeholder="e.g., classification, support (comma separated)"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewPrompt(false)}>
          <Button variant="secondary">Save as draft</Button>
          <Button variant="primary" onClick={() => setShowNewPrompt(false)}>
            Create prompt
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
