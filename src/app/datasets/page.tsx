"use client";

import { useState } from "react";
import { Database, Plus, Upload, Download, Eye, Trash2, GitBranch, FileSpreadsheet, FlaskConical, GraduationCap, Filter } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, Modal, ModalFooter, DataTable, Badge } from "@/components/ui";
import { datasetStats, datasets, availableEndpoints, type Dataset } from "@/lib/mock";

const typeConfig: Record<string, { icon: typeof Database; color: string; bg: string }> = {
  evaluation: { icon: FlaskConical, color: "text-muted", bg: "bg-panel" },
  golden: { icon: GraduationCap, color: "text-ember-text", bg: "bg-ember-tint" },
  training: { icon: Database, color: "text-healthy", bg: "bg-healthy-tint" },
};

export default function DatasetsPage() {
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterEndpoint, setFilterEndpoint] = useState<string>("all");

  const filteredDatasets = datasets.filter(ds => {
    if (filterType !== "all" && ds.type !== filterType) return false;
    if (filterEndpoint !== "all" && ds.endpoint !== filterEndpoint) return false;
    return true;
  });

  const handlePreview = (dataset: Dataset) => {
    setSelectedDataset(dataset);
    setShowPreview(true);
  };

  // Mock preview data
  const previewData = [
    { input: "My order hasn't arrived", expected_category: "shipping", expected_urgency: "high" },
    { input: "I was charged twice", expected_category: "billing", expected_urgency: "high" },
    { input: "How do I reset my password?", expected_category: "account", expected_urgency: "low" },
    { input: "Product arrived damaged", expected_category: "returns", expected_urgency: "medium" },
    { input: "Can I change my shipping address?", expected_category: "shipping", expected_urgency: "medium" },
  ];

  return (
    <AppShell
      section="OPTIMIZE"
      title="Datasets"
      action={{ label: "Upload dataset", icon: Upload, onClick: () => setShowUpload(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={datasetStats} />

        {/* Filters */}
        <div className="flex gap-3 items-center">
          <Filter size={16} className="text-muted" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
          >
            <option value="all">All types</option>
            <option value="evaluation">Evaluation</option>
            <option value="golden">Golden</option>
            <option value="training">Training</option>
          </select>
          <select
            value={filterEndpoint}
            onChange={(e) => setFilterEndpoint(e.target.value)}
            className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
          >
            <option value="all">All endpoints</option>
            {availableEndpoints.map(ep => (
              <option key={ep} value={ep}>{ep}</option>
            ))}
          </select>
          {(filterType !== "all" || filterEndpoint !== "all") && (
            <Button variant="secondary" size="small" onClick={() => { setFilterType("all"); setFilterEndpoint("all"); }}>
              Clear
            </Button>
          )}
        </div>

        {/* Datasets table */}
        <Card>
          <SectionHeader
            title={`Datasets (${filteredDatasets.length})`}
            subtitle="Evaluation, golden, and training datasets"
          />
          <DataTable
            keyField="id"
            columns={[
              {
                key: "name",
                header: "Name",
                className: "w-56",
                render: (row: Dataset) => {
                  const config = typeConfig[row.type];
                  const TypeIcon = config.icon;
                  return (
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded ${config.bg}`}>
                        <TypeIcon size={14} className={config.color} />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">{row.name}</p>
                        <p className="text-body-small text-muted">{row.description}</p>
                      </div>
                    </div>
                  );
                }
              },
              {
                key: "type",
                header: "Type",
                className: "w-28",
                render: (row: Dataset) => (
                  <span className={`px-2 py-0.5 rounded text-body-small font-medium ${typeConfig[row.type].bg} ${typeConfig[row.type].color}`}>
                    {row.type}
                  </span>
                )
              },
              {
                key: "endpoint",
                header: "Endpoint",
                className: "w-36",
                render: (row: Dataset) => <span className="text-body text-ink">{row.endpoint || "-"}</span>
              },
              {
                key: "rowCount",
                header: "Rows",
                className: "w-24 text-right",
                render: (row: Dataset) => <span className="text-number-medium text-ink">{row.rowCount.toLocaleString()}</span>
              },
              {
                key: "version",
                header: "Version",
                className: "w-20",
                render: (row: Dataset) => (
                  <div className="flex items-center gap-1">
                    <GitBranch size={12} className="text-muted" />
                    <span className="text-body-small text-ink">{row.version}</span>
                  </div>
                )
              },
              {
                key: "updatedAt",
                header: "Updated",
                className: "w-28",
                render: (row: Dataset) => <span className="text-body-small text-muted">{row.updatedAt}</span>
              },
              {
                key: "actions",
                header: "",
                className: "w-32 text-right",
                render: (row: Dataset) => (
                  <div className="flex gap-2 justify-end">
                    <Button variant="secondary" size="small" icon={Eye} onClick={() => handlePreview(row)}>
                      Preview
                    </Button>
                    <Button variant="secondary" size="small" icon={Download}>
                      Export
                    </Button>
                  </div>
                )
              }
            ]}
            data={filteredDatasets}
            onRowClick={(row) => setSelectedDataset(row)}
          />
        </Card>

        {/* Quick stats by type */}
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(typeConfig).map(([type, config]) => {
            const count = datasets.filter(d => d.type === type).length;
            const totalRows = datasets.filter(d => d.type === type).reduce((sum, d) => sum + d.rowCount, 0);
            const TypeIcon = config.icon;
            return (
              <Card key={type}>
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded ${config.bg}`}>
                      <TypeIcon size={20} className={config.color} />
                    </div>
                    <div>
                      <p className="text-body-strong text-ink capitalize">{type}</p>
                      <p className="text-body-small text-muted">{count} datasets</p>
                    </div>
                  </div>
                  <p className="text-number-large text-ink">{totalRows.toLocaleString()}</p>
                  <p className="text-body-small text-muted">total rows</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Upload Modal */}
      <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Upload Dataset">
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Dataset name</label>
            <input
              type="text"
              placeholder="e.g., support-tickets-eval-v4"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Description</label>
            <textarea
              placeholder="Describe what this dataset is for..."
              className="w-full h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Type</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="evaluation">Evaluation</option>
                <option value="golden">Golden</option>
                <option value="training">Training</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Endpoint</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="">None (general)</option>
                {availableEndpoints.map(ep => (
                  <option key={ep} value={ep}>{ep}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Upload file</label>
            <div className="border-2 border-dashed border-line rounded-sm p-8 text-center hover:bg-panel transition-colors cursor-pointer">
              <Upload size={32} className="mx-auto text-muted mb-2" />
              <p className="text-body text-ink">Drop CSV or JSONL file here</p>
              <p className="text-body-small text-muted mt-1">or click to browse</p>
            </div>
          </div>

          <div className="p-4 bg-panel rounded-sm">
            <p className="text-body-small text-muted mb-2">Expected columns:</p>
            <ul className="text-body-small text-ink space-y-1">
              <li>- <code className="bg-card px-1 rounded">input</code> - The input text or data</li>
              <li>- <code className="bg-card px-1 rounded">expected_*</code> - Expected outputs</li>
              <li>- <code className="bg-card px-1 rounded">metadata</code> - Optional metadata</li>
            </ul>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowUpload(false)}>
          <Button variant="primary" icon={Upload} onClick={() => setShowUpload(false)}>Upload</Button>
        </ModalFooter>
      </Modal>

      {/* Preview Modal */}
      <Modal open={showPreview} onClose={() => setShowPreview(false)} title={selectedDataset?.name || "Preview"}>
        {selectedDataset && (
          <div className="space-y-6">
            {/* Dataset info */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-small text-muted">Rows</p>
                <p className="text-body-strong text-ink">{selectedDataset.rowCount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Version</p>
                <p className="text-body-strong text-ink">{selectedDataset.version}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Created by</p>
                <p className="text-body-strong text-ink">{selectedDataset.createdBy}</p>
              </div>
            </div>

            {/* Columns */}
            <div>
              <p className="text-label-mono text-muted mb-2">COLUMNS</p>
              <div className="flex gap-2 flex-wrap">
                {selectedDataset.columns.map((col, i) => (
                  <span key={i} className="px-2 py-1 bg-panel rounded text-body-small text-ink font-mono">{col}</span>
                ))}
              </div>
            </div>

            {/* Splits (if training data) */}
            {selectedDataset.splits && (
              <div>
                <p className="text-label-mono text-muted mb-2">SPLITS</p>
                <div className="flex gap-4">
                  <div className="flex-1 p-3 bg-panel rounded-sm text-center">
                    <p className="text-number-medium text-ink">{selectedDataset.splits.train}%</p>
                    <p className="text-body-small text-muted">Train</p>
                  </div>
                  <div className="flex-1 p-3 bg-panel rounded-sm text-center">
                    <p className="text-number-medium text-ink">{selectedDataset.splits.eval}%</p>
                    <p className="text-body-small text-muted">Eval</p>
                  </div>
                  <div className="flex-1 p-3 bg-panel rounded-sm text-center">
                    <p className="text-number-medium text-ink">{selectedDataset.splits.test}%</p>
                    <p className="text-body-small text-muted">Test</p>
                  </div>
                </div>
              </div>
            )}

            {/* Sample data */}
            <div>
              <p className="text-label-mono text-muted mb-2">SAMPLE DATA (5 rows)</p>
              <div className="border border-line rounded-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-panel">
                    <tr>
                      {selectedDataset.columns.map((col, i) => (
                        <th key={i} className="text-left px-3 py-2 text-label-mono text-muted font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, i) => (
                      <tr key={i} className="border-t border-line">
                        {selectedDataset.columns.map((col, j) => (
                          <td key={j} className="px-3 py-2 text-body-small text-ink">
                            {(row as Record<string, string>)[col] || "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setShowPreview(false)}>
          <Button variant="secondary" icon={Download}>Export CSV</Button>
          <Button variant="secondary" icon={Download}>Export JSONL</Button>
          <Button variant="secondary" onClick={() => setShowPreview(false)}>Close</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
