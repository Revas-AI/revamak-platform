"use client";

import { useState, useMemo, useEffect } from "react";
import { Check, Loader2, AlertCircle, FileCode, Eye, History, Copy } from "lucide-react";
import { Modal, ModalFooter, Button, Badge, Card, DataTable } from "@/components/ui";
import {
  createPromptTemplate,
  updatePromptTemplate,
  deletePromptTemplate,
  listPromptTemplateVersions,
  getPromptTemplateVersion,
  renderPromptTemplate,
  extractVariables,
  previewRender,
  useMutation,
  type PromptTemplate,
  type PromptTemplateVersion,
  type CreatePromptTemplateRequest,
  type UpdatePromptTemplateRequest,
} from "@/lib/api";

// =====================
// Types
// =====================

interface PromptTemplateModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  pipelineId?: string;
  template?: PromptTemplate | null;
  onSuccess: () => void;
}

interface DeletePromptTemplateModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  template: PromptTemplate;
  onSuccess: () => void;
}

interface PromptTemplateDetailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  template: PromptTemplate;
  onEdit: () => void;
  onPreview: () => void;
  onDelete: () => void;
}

interface PreviewPromptModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  template: PromptTemplate;
}

interface VersionHistoryModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  template: PromptTemplate;
}

// =====================
// Create/Edit Modal
// =====================

export function PromptTemplateModal({
  open,
  onClose,
  workspaceId,
  pipelineId,
  template,
  onSuccess,
}: PromptTemplateModalProps) {
  const isEdit = !!template;

  const [formData, setFormData] = useState<CreatePromptTemplateRequest>({
    name: template?.name || "",
    description: template?.description || "",
    template: template?.template || "",
    pipeline_id: template?.pipeline_id || pipelineId,
  });

  const [showPreview, setShowPreview] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});

  // Extract variables from template
  const variables = useMemo(() => {
    return extractVariables(formData.template);
  }, [formData.template]);

  // Initialize variable values when variables change
  useEffect(() => {
    const newValues: Record<string, string> = {};
    variables.forEach((v) => {
      newValues[v] = variableValues[v] || "";
    });
    setVariableValues(newValues);
  }, [variables]);

  // Preview the rendered template
  const previewContent = useMemo(() => {
    return previewRender(formData.template, variableValues);
  }, [formData.template, variableValues]);

  const createMutation = useMutation<PromptTemplate, CreatePromptTemplateRequest>((data) =>
    createPromptTemplate(workspaceId, data)
  );

  const updateMutation = useMutation<PromptTemplate, UpdatePromptTemplateRequest>((data) =>
    updatePromptTemplate(workspaceId, template?.id || "", data)
  );

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await updateMutation.mutate({
          name: formData.name,
          description: formData.description,
          template: formData.template,
        });
      } else {
        await createMutation.mutate(formData);
      }
      onSuccess();
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  const isLoading = createMutation.isLoading || updateMutation.isLoading;
  const error = createMutation.error || updateMutation.error;

  const isValid = formData.name.trim() !== "" && formData.template.trim() !== "";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit prompt template" : "Create prompt template"}
      size="large"
    >
      <div className="space-y-5">
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body text-ember-text">{error.message}</p>
          </div>
        )}

        {/* Name */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Name <span className="text-ember">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="Support Response Template"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Description</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="Template for customer support responses"
          />
        </div>

        {/* Template Editor with Preview Toggle */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-body-small text-muted">
              Template <span className="text-ember">*</span>
            </label>
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-body-small transition-colors ${
                showPreview
                  ? "bg-ember text-white"
                  : "bg-panel text-muted hover:text-ink"
              }`}
            >
              <Eye size={14} />
              Preview
            </button>
          </div>

          <div className={`grid gap-4 ${showPreview ? "grid-cols-2" : "grid-cols-1"}`}>
            {/* Editor */}
            <div>
              <textarea
                value={formData.template}
                onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
                rows={10}
                placeholder="You are a helpful customer support agent.

Customer query: {{query}}

Previous context: {{context}}

Please provide a helpful response."
                spellCheck={false}
              />
              <p className="text-body-small text-muted mt-1.5">
                Use <code className="bg-panel px-1 rounded">{"{{variable}}"}</code> syntax for variables
              </p>
            </div>

            {/* Preview */}
            {showPreview && (
              <div>
                <div className="p-3 bg-panel border border-line rounded-sm h-[252px] overflow-auto">
                  <pre className="text-body-small text-ink whitespace-pre-wrap font-mono">
                    {previewContent}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Variables */}
        {variables.length > 0 && (
          <div>
            <label className="block text-body-small text-muted mb-1.5">
              Variables ({variables.length})
            </label>
            <div className="grid grid-cols-2 gap-3">
              {variables.map((variable) => (
                <div key={variable}>
                  <label className="block text-body-small text-ink mb-1">
                    {variable}
                  </label>
                  <input
                    type="text"
                    value={variableValues[variable] || ""}
                    onChange={(e) =>
                      setVariableValues({ ...variableValues, [variable]: e.target.value })
                    }
                    className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
                    placeholder={`Enter ${variable}...`}
                  />
                </div>
              ))}
            </div>
            <p className="text-body-small text-muted mt-2">
              Fill in sample values to preview the rendered template
            </p>
          </div>
        )}

        {variables.length === 0 && formData.template && (
          <div className="p-3 bg-panel rounded-sm">
            <p className="text-body-small text-muted">
              No variables detected. Add variables using <code className="bg-card px-1 rounded">{"{{variable_name}}"}</code> syntax.
            </p>
          </div>
        )}
      </div>

      <ModalFooter onCancel={onClose}>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={isLoading || !isValid}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              {isEdit ? "Saving..." : "Creating..."}
            </>
          ) : isEdit ? (
            "Save changes"
          ) : (
            "Create template"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Preview/Render Modal
// =====================

export function PreviewPromptModal({
  open,
  onClose,
  workspaceId,
  template,
}: PreviewPromptModalProps) {
  const variables = useMemo(() => extractVariables(template.template), [template.template]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [renderedContent, setRenderedContent] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Client-side preview
  const localPreview = useMemo(() => {
    return previewRender(template.template, variableValues);
  }, [template.template, variableValues]);

  // Server-side render (for validation)
  const handleRender = async () => {
    setIsRendering(true);
    setError(null);

    try {
      const result = await renderPromptTemplate(workspaceId, template.id, variableValues);
      setRenderedContent(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Render failed");
    } finally {
      setIsRendering(false);
    }
  };

  const handleCopy = () => {
    const content = renderedContent || localPreview;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setVariableValues({});
    setRenderedContent(null);
    setError(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={`Preview: ${template.name}`} size="large">
      <div className="space-y-5">
        {/* Variables Input */}
        {variables.length > 0 ? (
          <div>
            <label className="block text-body-small text-muted mb-2">
              Enter variable values
            </label>
            <div className="grid grid-cols-2 gap-3">
              {variables.map((variable) => (
                <div key={variable}>
                  <label className="block text-body-small text-ink mb-1">
                    {variable}
                  </label>
                  <input
                    type="text"
                    value={variableValues[variable] || ""}
                    onChange={(e) =>
                      setVariableValues({ ...variableValues, [variable]: e.target.value })
                    }
                    className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
                    placeholder={`Enter ${variable}...`}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Card className="bg-panel">
            <p className="text-body-small text-muted">
              This template has no variables.
            </p>
          </Card>
        )}

        {/* Error */}
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm">
            <p className="text-body text-ember-text">{error}</p>
          </div>
        )}

        {/* Preview Output */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-body-small text-muted">Rendered Output</label>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-body-small bg-panel text-muted hover:text-ink transition-colors"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="p-4 bg-panel border border-line rounded-sm min-h-[200px] max-h-[400px] overflow-auto">
            <pre className="text-body text-ink whitespace-pre-wrap font-mono text-sm">
              {renderedContent || localPreview}
            </pre>
          </div>
        </div>
      </div>

      <ModalFooter onCancel={handleClose}>
        <Button
          variant="primary"
          onClick={handleRender}
          disabled={isRendering}
        >
          {isRendering ? "Rendering..." : "Render (Server)"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Version History Modal
// =====================

export function VersionHistoryModal({
  open,
  onClose,
  workspaceId,
  template,
}: VersionHistoryModalProps) {
  const [versions, setVersions] = useState<PromptTemplateVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<PromptTemplateVersion | null>(null);

  useEffect(() => {
    if (open) {
      loadVersions();
    }
  }, [open]);

  const loadVersions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await listPromptTemplateVersions(workspaceId, template.id);
      setVersions(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load versions");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewVersion = async (version: number) => {
    try {
      const result = await getPromptTemplateVersion(workspaceId, template.id, version);
      setSelectedVersion(result);
    } catch {
      // Error handling
    }
  };

  const handleClose = () => {
    setSelectedVersion(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={`Version History: ${template.name}`} size="large">
      <div className="space-y-5">
        {isLoading ? (
          <div className="py-8 flex justify-center">
            <Loader2 size={24} className="animate-spin text-muted" />
          </div>
        ) : error ? (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm">
            <p className="text-body text-ember-text">{error}</p>
          </div>
        ) : selectedVersion ? (
          // Version Detail View
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge tone="promoted">v{selectedVersion.version}</Badge>
                <span className="text-body-small text-muted">
                  by {selectedVersion.created_by} · {new Date(selectedVersion.created_at).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => setSelectedVersion(null)}
                className="text-body-small text-ember-text hover:underline"
              >
                ← Back to list
              </button>
            </div>

            <div>
              <label className="block text-body-small text-muted mb-1.5">Template Content</label>
              <div className="p-4 bg-panel border border-line rounded-sm max-h-[300px] overflow-auto">
                <pre className="text-body-small text-ink whitespace-pre-wrap font-mono">
                  {selectedVersion.template}
                </pre>
              </div>
            </div>

            <div>
              <label className="block text-body-small text-muted mb-1.5">Variables</label>
              <div className="flex flex-wrap gap-2">
                {selectedVersion.variables.map((v) => (
                  <Badge key={v} tone="neutral">{v}</Badge>
                ))}
                {selectedVersion.variables.length === 0 && (
                  <span className="text-body-small text-muted">No variables</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Version List View
          <div>
            <DataTable
              columns={[
                {
                  key: "version",
                  header: "Version",
                  className: "w-24",
                  render: (item) => (
                    <div className="flex items-center gap-2">
                      <span className="text-body-strong">v{item.version}</span>
                      {item.version === template.version && (
                        <Badge tone="healthy">Current</Badge>
                      )}
                    </div>
                  ),
                },
                {
                  key: "variables",
                  header: "Variables",
                  render: (item) => (
                    <span className="text-body-small text-muted">
                      {item.variables.join(", ") || "None"}
                    </span>
                  ),
                },
                {
                  key: "created_by",
                  header: "Author",
                  className: "w-32",
                },
                {
                  key: "created_at",
                  header: "Created",
                  className: "w-32",
                  render: (item) => new Date(item.created_at).toLocaleDateString(),
                },
                {
                  key: "actions",
                  header: "",
                  className: "w-20",
                  render: (item) => (
                    <button
                      onClick={() => setSelectedVersion(item)}
                      className="text-body-small text-ember-text hover:underline"
                    >
                      View
                    </button>
                  ),
                },
              ]}
              data={versions}
              keyField="version"
            />
          </div>
        )}
      </div>

      <ModalFooter onCancel={handleClose}>
        <Button variant="primary" onClick={handleClose}>
          Done
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Delete Confirmation Modal
// =====================

export function DeletePromptTemplateModal({
  open,
  onClose,
  workspaceId,
  template,
  onSuccess,
}: DeletePromptTemplateModalProps) {
  const deleteMutation = useMutation<void, void>(() =>
    deletePromptTemplate(workspaceId, template.id)
  );

  const handleDelete = async () => {
    try {
      await deleteMutation.mutate();
      onSuccess();
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Delete prompt template">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Are you sure you want to delete <strong>{template.name}</strong>?
        </p>

        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Version</span>
              <span className="text-body text-ink">v{template.version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Variables</span>
              <span className="text-body text-ink">{template.variables.length}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-ember-tint border-ember/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action cannot be undone</p>
              <p className="text-body-small text-ember-text mt-1">
                All {template.version} versions of this template will be permanently deleted.
              </p>
            </div>
          </div>
        </Card>

        {deleteMutation.error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm">
            <p className="text-body text-ember-text">{deleteMutation.error.message}</p>
          </div>
        )}
      </div>

      <ModalFooter onCancel={onClose}>
        <Button
          variant="ember"
          onClick={handleDelete}
          disabled={deleteMutation.isLoading}
        >
          {deleteMutation.isLoading ? "Deleting..." : "Delete template"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Prompt Template Detail Modal
// =====================

export function PromptTemplateDetailModal({
  open,
  onClose,
  workspaceId,
  template,
  onEdit,
  onPreview,
  onDelete,
}: PromptTemplateDetailModalProps) {
  const [showVersions, setShowVersions] = useState(false);

  const handleClose = () => {
    setShowVersions(false);
    onClose();
  };

  if (showVersions) {
    return (
      <VersionHistoryModal
        open={open}
        onClose={() => setShowVersions(false)}
        workspaceId={workspaceId}
        template={template}
      />
    );
  }

  return (
    <Modal open={open} onClose={handleClose} title={template.name}>
      <div className="space-y-5">
        {/* Version Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge tone="promoted">v{template.version}</Badge>
            <span className="text-body-small text-muted">
              {template.variables.length} variables
            </span>
          </div>
          <button
            onClick={() => setShowVersions(true)}
            className="flex items-center gap-1.5 text-body-small text-ember-text hover:underline"
          >
            <History size={14} />
            Version history
          </button>
        </div>

        {/* Description */}
        {template.description && (
          <div>
            <label className="block text-body-small text-muted mb-1">Description</label>
            <p className="text-body text-ink">{template.description}</p>
          </div>
        )}

        {/* Template Preview */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Template</label>
          <div className="p-3 bg-panel border border-line rounded-sm max-h-[200px] overflow-auto">
            <pre className="text-body-small text-ink whitespace-pre-wrap font-mono">
              {template.template}
            </pre>
          </div>
        </div>

        {/* Variables */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Variables</label>
          {template.variables.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {template.variables.map((v) => (
                <code key={v} className="px-2 py-1 bg-panel rounded text-body-small text-ink">
                  {`{{${v}}}`}
                </code>
              ))}
            </div>
          ) : (
            <p className="text-body-small text-muted">No variables defined</p>
          )}
        </div>

        {/* Metadata */}
        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Created by</span>
              <span className="text-body text-ink">{template.created_by}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Created</span>
              <span className="text-body text-ink">
                {new Date(template.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Last updated</span>
              <span className="text-body text-ink">
                {new Date(template.updated_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <ModalFooter onCancel={handleClose}>
        <div className="flex gap-2 w-full justify-between">
          <Button variant="secondary" onClick={onDelete}>
            Delete
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onEdit}>
              Edit
            </Button>
            <Button variant="primary" icon={Eye} onClick={onPreview}>
              Preview
            </Button>
          </div>
        </div>
      </ModalFooter>
    </Modal>
  );
}
