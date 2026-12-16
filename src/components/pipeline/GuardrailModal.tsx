"use client";

import { useState } from "react";
import { Check, Loader2, AlertCircle, Shield, Play } from "lucide-react";
import { Modal, ModalFooter, Button, Badge, Card } from "@/components/ui";
import {
  createGuardrail,
  updateGuardrail,
  deleteGuardrail,
  enableGuardrail,
  disableGuardrail,
  testGuardrail,
  useMutation,
  type Guardrail,
  type CreateGuardrailRequest,
  type UpdateGuardrailRequest,
  type GuardrailKind,
  type GuardrailAction,
  type TestGuardrailResponse,
} from "@/lib/api";

// =====================
// Types
// =====================

interface GuardrailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  pipelineId?: string;
  guardrail?: Guardrail | null;
  onSuccess: () => void;
}

interface DeleteGuardrailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  guardrail: Guardrail;
  onSuccess: () => void;
}

interface TestGuardrailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  guardrail: Guardrail;
}

interface GuardrailDetailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  guardrail: Guardrail;
  onEdit: () => void;
  onTest: () => void;
  onDelete: () => void;
  onToggle: () => void;
}

// Guardrail kind options
const GUARDRAIL_KINDS: { value: GuardrailKind; label: string; description: string }[] = [
  {
    value: "input_filter",
    label: "Input Filter",
    description: "Filter incoming requests before the model processes them",
  },
  {
    value: "output_filter",
    label: "Output Filter",
    description: "Filter model responses before returning to users",
  },
  {
    value: "pii_redaction",
    label: "PII Redaction",
    description: "Detect and redact personally identifiable information",
  },
  {
    value: "content_moderation",
    label: "Content Moderation",
    description: "Flag or block inappropriate content",
  },
];

// Guardrail action options
const GUARDRAIL_ACTIONS: { value: GuardrailAction; label: string; description: string }[] = [
  {
    value: "block",
    label: "Block",
    description: "Reject the request or response entirely",
  },
  {
    value: "warn",
    label: "Warn",
    description: "Log a warning but allow the content through",
  },
  {
    value: "redact",
    label: "Redact",
    description: "Remove or mask the matched content",
  },
  {
    value: "log",
    label: "Log",
    description: "Silently log for audit purposes",
  },
];

// Default config templates per kind
const DEFAULT_CONFIGS: Record<GuardrailKind, Record<string, unknown>> = {
  input_filter: {
    patterns: [],
    keywords: [],
    max_length: 10000,
  },
  output_filter: {
    patterns: [],
    keywords: [],
    max_length: 10000,
  },
  pii_redaction: {
    detect_email: true,
    detect_phone: true,
    detect_ssn: true,
    detect_credit_card: true,
    detect_names: false,
    replacement: "[REDACTED]",
  },
  content_moderation: {
    toxicity_threshold: 0.7,
    categories: ["hate", "violence", "sexual", "self_harm"],
  },
};

// =====================
// Create/Edit Modal
// =====================

export function GuardrailModal({
  open,
  onClose,
  workspaceId,
  pipelineId,
  guardrail,
  onSuccess,
}: GuardrailModalProps) {
  const isEdit = !!guardrail;

  const [formData, setFormData] = useState<CreateGuardrailRequest>({
    name: guardrail?.name || "",
    kind: guardrail?.kind || "input_filter",
    config: guardrail?.config || DEFAULT_CONFIGS["input_filter"],
    action: guardrail?.action || "block",
    priority: guardrail?.priority || 100,
    pipeline_id: guardrail?.pipeline_id || pipelineId,
  });

  const [configJson, setConfigJson] = useState(
    JSON.stringify(formData.config, null, 2)
  );
  const [configError, setConfigError] = useState<string | null>(null);

  const createMutation = useMutation<Guardrail, CreateGuardrailRequest>((data) =>
    createGuardrail(workspaceId, data)
  );

  const updateMutation = useMutation<Guardrail, UpdateGuardrailRequest>((data) =>
    updateGuardrail(workspaceId, guardrail?.id || "", data)
  );

  const handleKindChange = (kind: GuardrailKind) => {
    const newConfig = DEFAULT_CONFIGS[kind];
    setFormData({ ...formData, kind, config: newConfig });
    setConfigJson(JSON.stringify(newConfig, null, 2));
    setConfigError(null);
  };

  const handleConfigChange = (value: string) => {
    setConfigJson(value);
    try {
      const parsed = JSON.parse(value);
      setFormData({ ...formData, config: parsed });
      setConfigError(null);
    } catch {
      setConfigError("Invalid JSON");
    }
  };

  const handleSubmit = async () => {
    if (configError) return;

    try {
      if (isEdit) {
        await updateMutation.mutate({
          name: formData.name,
          config: formData.config,
          action: formData.action,
          priority: formData.priority,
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

  const isValid =
    formData.name.trim() !== "" &&
    !configError;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit guardrail" : "Create guardrail"}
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
            placeholder="PII Redaction"
          />
        </div>

        {/* Kind */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Type <span className="text-ember">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {GUARDRAIL_KINDS.map((kind) => {
              const isSelected = formData.kind === kind.value;
              return (
                <button
                  key={kind.value}
                  type="button"
                  onClick={() => !isEdit && handleKindChange(kind.value)}
                  disabled={isEdit}
                  className={`p-3 rounded-sm border text-left transition-colors ${
                    isSelected
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  } ${isEdit ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <p className="text-body-strong text-ink">{kind.label}</p>
                  <p className="text-body-small text-muted mt-0.5">{kind.description}</p>
                </button>
              );
            })}
          </div>
          {isEdit && (
            <p className="text-body-small text-muted mt-1">
              Type cannot be changed after creation
            </p>
          )}
        </div>

        {/* Action */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Action <span className="text-ember">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {GUARDRAIL_ACTIONS.map((action) => {
              const isSelected = formData.action === action.value;
              return (
                <button
                  key={action.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, action: action.value })}
                  className={`px-4 py-2 rounded-sm border transition-colors ${
                    isSelected
                      ? "border-ember bg-ember text-white"
                      : "border-line bg-card text-ink hover:bg-panel"
                  }`}
                >
                  {action.label}
                </button>
              );
            })}
          </div>
          <p className="text-body-small text-muted mt-2">
            {GUARDRAIL_ACTIONS.find((a) => a.value === formData.action)?.description}
          </p>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Priority
          </label>
          <input
            type="number"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
            className="w-32 h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            min={0}
          />
          <p className="text-body-small text-muted mt-1">
            Lower numbers run first (0 = highest priority)
          </p>
        </div>

        {/* Config */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Configuration (JSON)
          </label>
          <textarea
            value={configJson}
            onChange={(e) => handleConfigChange(e.target.value)}
            className={`w-full px-3 py-2 bg-card border rounded-sm text-body text-ink font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent ${
              configError ? "border-ember" : "border-line"
            }`}
            rows={8}
            spellCheck={false}
          />
          {configError && (
            <p className="text-body-small text-ember-text mt-1">{configError}</p>
          )}
        </div>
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
            "Create guardrail"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Test Guardrail Modal
// =====================

export function TestGuardrailModal({
  open,
  onClose,
  workspaceId,
  guardrail,
}: TestGuardrailModalProps) {
  const [testInput, setTestInput] = useState("");
  const [testResult, setTestResult] = useState<TestGuardrailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    if (!testInput.trim()) return;

    setIsLoading(true);
    setError(null);
    setTestResult(null);

    try {
      const result = await testGuardrail(workspaceId, guardrail.id, { input: testInput });
      setTestResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Test failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTestInput("");
    setTestResult(null);
    setError(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={`Test: ${guardrail.name}`}>
      <div className="space-y-5">
        {/* Guardrail Info */}
        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Type</span>
              <span className="text-body text-ink">{guardrail.kind.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Action</span>
              <Badge tone={guardrail.action === "block" ? "alert" : "neutral"}>
                {guardrail.action}
              </Badge>
            </div>
          </div>
        </Card>

        {/* Test Input */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Test Input
          </label>
          <textarea
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            rows={4}
            placeholder="Enter text to test against this guardrail..."
          />
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm">
            <p className="text-body text-ember-text">{error}</p>
          </div>
        )}

        {/* Test Result */}
        {testResult && (
          <div className={`p-4 rounded-sm border ${
            testResult.triggered
              ? "bg-ember-tint border-ember/20"
              : "bg-healthy-tint border-healthy/20"
          }`}>
            <div className="flex items-center gap-3 mb-3">
              {testResult.triggered ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-ember flex items-center justify-center">
                    <AlertCircle size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ember-text">Guardrail triggered</p>
                    <p className="text-body-small text-ember-text">
                      Action: {testResult.action_taken}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-full bg-healthy flex items-center justify-center">
                    <Check size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-body-strong text-healthy">Passed</p>
                    <p className="text-body-small text-muted">
                      No violations detected
                    </p>
                  </div>
                </>
              )}
            </div>

            {testResult.details && Object.keys(testResult.details).length > 0 && (
              <div className="mt-3 pt-3 border-t border-line/50">
                <p className="text-body-small text-muted mb-2">Details:</p>
                <pre className="text-body-small font-mono bg-card/50 p-2 rounded overflow-x-auto">
                  {JSON.stringify(testResult.details, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      <ModalFooter onCancel={handleClose}>
        <Button
          variant="primary"
          icon={Play}
          onClick={handleTest}
          disabled={isLoading || !testInput.trim()}
        >
          {isLoading ? "Testing..." : "Run test"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Delete Confirmation Modal
// =====================

export function DeleteGuardrailModal({
  open,
  onClose,
  workspaceId,
  guardrail,
  onSuccess,
}: DeleteGuardrailModalProps) {
  const deleteMutation = useMutation<void, void>(() =>
    deleteGuardrail(workspaceId, guardrail.id)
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
    <Modal open={open} onClose={onClose} title="Delete guardrail">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Are you sure you want to delete <strong>{guardrail.name}</strong>?
        </p>

        <Card className="bg-ember-tint border-ember/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action cannot be undone</p>
              <p className="text-body-small text-ember-text mt-1">
                This guardrail will no longer protect your pipeline.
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
          {deleteMutation.isLoading ? "Deleting..." : "Delete guardrail"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Guardrail Detail Modal
// =====================

export function GuardrailDetailModal({
  open,
  onClose,
  workspaceId,
  guardrail,
  onEdit,
  onTest,
  onDelete,
  onToggle,
}: GuardrailDetailModalProps) {
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      if (guardrail.enabled) {
        await disableGuardrail(workspaceId, guardrail.id);
      } else {
        await enableGuardrail(workspaceId, guardrail.id);
      }
      onToggle();
    } catch {
      // Error handling
    } finally {
      setIsToggling(false);
    }
  };

  const getKindLabel = (kind: GuardrailKind) => {
    return GUARDRAIL_KINDS.find((k) => k.value === kind)?.label || kind;
  };

  const getActionBadge = (action: GuardrailAction) => {
    const tones: Record<GuardrailAction, "alert" | "promoted" | "neutral" | "healthy"> = {
      block: "alert",
      warn: "promoted",
      redact: "neutral",
      log: "neutral",
    };
    return <Badge tone={tones[action]}>{action}</Badge>;
  };

  return (
    <Modal open={open} onClose={onClose} title={guardrail.name}>
      <div className="space-y-5">
        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="text-body-small text-muted">Status</span>
          <Badge tone={guardrail.enabled ? "healthy" : "neutral"}>
            {guardrail.enabled ? "Enabled" : "Disabled"}
          </Badge>
        </div>

        {/* Details Card */}
        <Card className="bg-panel">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Type</span>
              <span className="text-body text-ink">{getKindLabel(guardrail.kind)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Action</span>
              {getActionBadge(guardrail.action)}
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Priority</span>
              <span className="text-body text-ink">{guardrail.priority}</span>
            </div>
          </div>
        </Card>

        {/* Config */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Configuration</label>
          <pre className="p-3 bg-panel rounded-sm text-body-small font-mono overflow-x-auto">
            {JSON.stringify(guardrail.config, null, 2)}
          </pre>
        </div>

        {/* Metadata */}
        <div className="pt-3 border-t border-line">
          <div className="text-body-small text-muted">
            Created {new Date(guardrail.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      <ModalFooter onCancel={onClose}>
        <div className="flex gap-2 w-full justify-between">
          <Button variant="secondary" onClick={onDelete}>
            Delete
          </Button>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleToggle}
              disabled={isToggling}
            >
              {isToggling ? "..." : guardrail.enabled ? "Disable" : "Enable"}
            </Button>
            <Button variant="secondary" onClick={onEdit}>
              Edit
            </Button>
            <Button variant="primary" icon={Play} onClick={onTest}>
              Test
            </Button>
          </div>
        </div>
      </ModalFooter>
    </Modal>
  );
}
