"use client";

import { useState, useMemo, useEffect } from "react";
import { Check, Loader2, AlertCircle, GitBranch, Plus, Trash2, Settings, Expand } from "lucide-react";
import { Modal, ModalFooter, Button, Badge, Card, DataTable } from "@/components/ui";
import {
  createSweepSpace,
  updateSweepSpace,
  deleteSweepSpace,
  expandSweepSpace,
  estimateConfigCount,
  validateSweepSpace,
  useMutation,
  type SweepSpace,
  type ParameterRange,
  type CreateSweepSpaceRequest,
  type UpdateSweepSpaceRequest,
  type ExpandedConfig,
  type SweepStrategy,
} from "@/lib/api";

// =====================
// Types
// =====================

interface SweepSpaceModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  pipelineId: string;
  sweepSpace?: SweepSpace | null;
  onSuccess: () => void;
}

interface DeleteSweepSpaceModalProps {
  open: boolean;
  onClose: () => void;
  sweepSpace: SweepSpace;
  onSuccess: () => void;
}

interface ExpandSweepModalProps {
  open: boolean;
  onClose: () => void;
  sweepSpace: SweepSpace;
}

interface SweepSpaceDetailModalProps {
  open: boolean;
  onClose: () => void;
  sweepSpace: SweepSpace;
  onEdit: () => void;
  onExpand: () => void;
  onDelete: () => void;
}

interface ParameterEditorProps {
  name: string;
  parameter: ParameterRange;
  onChange: (name: string, param: ParameterRange) => void;
  onRemove: (name: string) => void;
}

// =====================
// Strategy Labels
// =====================

const strategyLabels: Record<SweepStrategy, string> = {
  grid: "Grid Search",
  random: "Random Search",
  bayesian: "Bayesian Optimization",
};

const strategyDescriptions: Record<SweepStrategy, string> = {
  grid: "Exhaustively try all parameter combinations",
  random: "Randomly sample from parameter space",
  bayesian: "Use probabilistic model to find optimal parameters",
};

// =====================
// Parameter Editor Component
// =====================

function ParameterEditor({ name, parameter, onChange, onRemove }: ParameterEditorProps) {
  const handleTypeChange = (type: ParameterRange["type"]) => {
    const newParam: ParameterRange = { type };
    if (type === "range" || type === "uniform" || type === "log_uniform") {
      newParam.min = 0;
      newParam.max = 1;
    }
    if (type === "choice") {
      newParam.choices = [];
    }
    onChange(name, newParam);
  };

  const handleMinChange = (value: string) => {
    onChange(name, { ...parameter, min: parseFloat(value) || 0 });
  };

  const handleMaxChange = (value: string) => {
    onChange(name, { ...parameter, max: parseFloat(value) || 0 });
  };

  const handleStepChange = (value: string) => {
    onChange(name, { ...parameter, step: parseFloat(value) || undefined });
  };

  const handleChoicesChange = (value: string) => {
    const choices = value.split(",").map((s) => {
      const trimmed = s.trim();
      const num = parseFloat(trimmed);
      return isNaN(num) ? trimmed : num;
    });
    onChange(name, { ...parameter, choices });
  };

  return (
    <Card className="bg-panel">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-body-strong text-ink">{name}</span>
          <button
            type="button"
            onClick={() => onRemove(name)}
            className="p-1 text-muted hover:text-ember transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-body-small text-muted mb-1">Type</label>
            <select
              value={parameter.type}
              onChange={(e) => handleTypeChange(e.target.value as ParameterRange["type"])}
              className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
            >
              <option value="range">Range (discrete)</option>
              <option value="uniform">Uniform (continuous)</option>
              <option value="log_uniform">Log Uniform</option>
              <option value="choice">Choice</option>
            </select>
          </div>

          {(parameter.type === "range" || parameter.type === "uniform" || parameter.type === "log_uniform") && (
            <>
              <div>
                <label className="block text-body-small text-muted mb-1">Min</label>
                <input
                  type="number"
                  value={parameter.min ?? 0}
                  onChange={(e) => handleMinChange(e.target.value)}
                  className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
                />
              </div>
              <div>
                <label className="block text-body-small text-muted mb-1">Max</label>
                <input
                  type="number"
                  value={parameter.max ?? 1}
                  onChange={(e) => handleMaxChange(e.target.value)}
                  className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
                />
              </div>
              {parameter.type === "range" && (
                <div>
                  <label className="block text-body-small text-muted mb-1">Step</label>
                  <input
                    type="number"
                    value={parameter.step ?? ""}
                    onChange={(e) => handleStepChange(e.target.value)}
                    placeholder="1"
                    className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
                  />
                </div>
              )}
            </>
          )}

          {parameter.type === "choice" && (
            <div className="col-span-2">
              <label className="block text-body-small text-muted mb-1">
                Choices (comma-separated)
              </label>
              <input
                type="text"
                value={parameter.choices?.join(", ") ?? ""}
                onChange={(e) => handleChoicesChange(e.target.value)}
                placeholder="value1, value2, value3"
                className="w-full h-9 px-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

// =====================
// Create/Edit Modal
// =====================

export function SweepSpaceModal({
  open,
  onClose,
  workspaceId,
  pipelineId,
  sweepSpace,
  onSuccess,
}: SweepSpaceModalProps) {
  const isEdit = !!sweepSpace;

  const [formData, setFormData] = useState<CreateSweepSpaceRequest>({
    name: sweepSpace?.name || "",
    parameters: sweepSpace?.parameters || {},
    constraints: sweepSpace?.constraints || {},
    strategy: sweepSpace?.strategy || "grid",
  });

  const [newParamName, setNewParamName] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Reset form when modal opens with different sweep space
  useEffect(() => {
    if (open) {
      setFormData({
        name: sweepSpace?.name || "",
        parameters: sweepSpace?.parameters || {},
        constraints: sweepSpace?.constraints || {},
        strategy: sweepSpace?.strategy || "grid",
      });
      setValidationErrors([]);
    }
  }, [open, sweepSpace]);

  const estimatedConfigs = useMemo(() => {
    if (formData.strategy !== "grid") return null;
    const mockSpace = {
      ...formData,
      id: "",
      pipeline_id: pipelineId,
      workspace_id: workspaceId,
      created_at: "",
    } as SweepSpace;
    return estimateConfigCount(mockSpace);
  }, [formData, pipelineId, workspaceId]);

  const createMutation = useMutation<SweepSpace, CreateSweepSpaceRequest>((data) =>
    createSweepSpace(workspaceId, pipelineId, data)
  );

  const updateMutation = useMutation<SweepSpace, UpdateSweepSpaceRequest>((data) =>
    updateSweepSpace(sweepSpace?.id || "", data)
  );

  const handleAddParameter = () => {
    if (!newParamName.trim()) return;
    if (formData.parameters[newParamName]) return;

    setFormData({
      ...formData,
      parameters: {
        ...formData.parameters,
        [newParamName]: { type: "choice", choices: [] },
      },
    });
    setNewParamName("");
  };

  const handleParameterChange = (name: string, param: ParameterRange) => {
    setFormData({
      ...formData,
      parameters: {
        ...formData.parameters,
        [name]: param,
      },
    });
  };

  const handleRemoveParameter = (name: string) => {
    const { [name]: _, ...rest } = formData.parameters;
    setFormData({
      ...formData,
      parameters: rest,
    });
  };

  const handleSubmit = async () => {
    // Validate
    const errors = validateSweepSpace(formData);
    if (errors.length > 0) {
      setValidationErrors(errors.map((e) => `${e.field}: ${e.message}`));
      return;
    }

    if (Object.keys(formData.parameters).length === 0) {
      setValidationErrors(["At least one parameter is required"]);
      return;
    }

    setValidationErrors([]);

    try {
      if (isEdit) {
        await updateMutation.mutate({
          name: formData.name,
          parameters: formData.parameters,
          constraints: formData.constraints,
          strategy: formData.strategy,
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

  const isValid = formData.name.trim() !== "" && Object.keys(formData.parameters).length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit sweep space" : "Create sweep space"}
      size="large"
    >
      <div className="space-y-5">
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body text-ember-text">{error.message}</p>
          </div>
        )}

        {validationErrors.length > 0 && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm">
            <p className="text-body-strong text-ember-text mb-1">Validation errors:</p>
            <ul className="list-disc list-inside text-body-small text-ember-text">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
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
            placeholder="Quantization Sweep"
          />
        </div>

        {/* Strategy */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Strategy <span className="text-ember">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(["grid", "random", "bayesian"] as SweepStrategy[]).map((strategy) => (
              <button
                key={strategy}
                type="button"
                onClick={() => setFormData({ ...formData, strategy })}
                className={`p-3 rounded-sm border text-left transition-all ${
                  formData.strategy === strategy
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <p className="text-body-strong text-ink">{strategyLabels[strategy]}</p>
                <p className="text-body-small text-muted mt-0.5">{strategyDescriptions[strategy]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Parameters */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-body-small text-muted">
              Parameters <span className="text-ember">*</span>
            </label>
            {estimatedConfigs !== null && estimatedConfigs !== Infinity && (
              <Badge tone="promoted">{estimatedConfigs} configurations</Badge>
            )}
          </div>

          <div className="space-y-3 mb-3">
            {Object.entries(formData.parameters).map(([name, param]) => (
              <ParameterEditor
                key={name}
                name={name}
                parameter={param}
                onChange={handleParameterChange}
                onRemove={handleRemoveParameter}
              />
            ))}
          </div>

          {/* Add new parameter */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newParamName}
              onChange={(e) => setNewParamName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddParameter()}
              placeholder="Parameter name (e.g., batch_size)"
              className="flex-1 h-9 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
            />
            <Button
              variant="secondary"
              icon={Plus}
              onClick={handleAddParameter}
              disabled={!newParamName.trim() || !!formData.parameters[newParamName]}
            >
              Add
            </Button>
          </div>
        </div>

        {Object.keys(formData.parameters).length === 0 && (
          <Card className="bg-panel">
            <div className="text-center py-4">
              <Settings size={32} className="mx-auto mb-2 text-muted" />
              <p className="text-body text-muted">No parameters defined</p>
              <p className="text-body-small text-muted mt-1">
                Add parameters to define your sweep space
              </p>
            </div>
          </Card>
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
            "Create sweep space"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Expand Sweep Modal
// =====================

export function ExpandSweepModal({
  open,
  onClose,
  sweepSpace,
}: ExpandSweepModalProps) {
  const [configs, setConfigs] = useState<ExpandedConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [maxConfigs, setMaxConfigs] = useState(50);

  useEffect(() => {
    if (open) {
      loadConfigs();
    }
  }, [open, maxConfigs]);

  const loadConfigs = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await expandSweepSpace(sweepSpace.id, { max_configs: maxConfigs });
      setConfigs(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to expand configurations");
      setConfigs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setConfigs([]);
    onClose();
  };

  const estimatedTotal = estimateConfigCount(sweepSpace);
  const paramKeys = Object.keys(sweepSpace.parameters);

  return (
    <Modal open={open} onClose={handleClose} title={`Expand: ${sweepSpace.name}`} size="large">
      <div className="space-y-5">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-body-small text-muted">Max configs:</label>
              <select
                value={maxConfigs}
                onChange={(e) => setMaxConfigs(parseInt(e.target.value))}
                className="h-8 px-2 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={200}>200</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{sweepSpace.strategy}</Badge>
            {estimatedTotal !== Infinity && (
              <Badge tone="promoted">{estimatedTotal} total</Badge>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body-small text-ember-text">{error}</p>
          </div>
        )}

        {/* Configs Table */}
        {isLoading ? (
          <div className="py-8 flex justify-center">
            <Loader2 size={24} className="animate-spin text-muted" />
          </div>
        ) : (
          <div className="max-h-[400px] overflow-auto">
            <DataTable
              columns={[
                {
                  key: "config_id",
                  header: "#",
                  className: "w-16",
                  render: (item: ExpandedConfig) => (
                    <span className="text-body-small text-muted">{item.config_id.replace("config_", "")}</span>
                  ),
                },
                ...paramKeys.map((key) => ({
                  key,
                  header: key,
                  render: (item: ExpandedConfig) => {
                    const value = item.parameters[key];
                    return (
                      <code className="px-1.5 py-0.5 bg-panel rounded text-body-small">
                        {typeof value === "object" ? JSON.stringify(value) : String(value)}
                      </code>
                    );
                  },
                })),
              ]}
              data={configs}
              keyField="config_id"
            />
          </div>
        )}

        {/* Summary */}
        {!isLoading && configs.length > 0 && (
          <Card className="bg-panel">
            <div className="flex items-center justify-between">
              <span className="text-body-small text-muted">
                Showing {configs.length} of {estimatedTotal === Infinity ? "∞" : estimatedTotal} configurations
              </span>
              {estimatedTotal !== Infinity && configs.length < estimatedTotal && (
                <span className="text-body-small text-muted">
                  Increase max configs to see more
                </span>
              )}
            </div>
          </Card>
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

export function DeleteSweepSpaceModal({
  open,
  onClose,
  sweepSpace,
  onSuccess,
}: DeleteSweepSpaceModalProps) {
  const deleteMutation = useMutation<void, void>(() =>
    deleteSweepSpace(sweepSpace.id)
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

  const estimatedTotal = estimateConfigCount(sweepSpace);

  return (
    <Modal open={open} onClose={onClose} title="Delete sweep space">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Are you sure you want to delete <strong>{sweepSpace.name}</strong>?
        </p>

        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Strategy</span>
              <span className="text-body text-ink">{strategyLabels[sweepSpace.strategy]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Parameters</span>
              <span className="text-body text-ink">{Object.keys(sweepSpace.parameters).length}</span>
            </div>
            {estimatedTotal !== Infinity && (
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Configurations</span>
                <span className="text-body text-ink">{estimatedTotal}</span>
              </div>
            )}
          </div>
        </Card>

        <Card className="bg-ember-tint border-ember/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action cannot be undone</p>
              <p className="text-body-small text-ember-text mt-1">
                Any pipeline runs referencing this sweep space may fail.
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
          {deleteMutation.isLoading ? "Deleting..." : "Delete sweep space"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Sweep Space Detail Modal
// =====================

export function SweepSpaceDetailModal({
  open,
  onClose,
  sweepSpace,
  onEdit,
  onExpand,
  onDelete,
}: SweepSpaceDetailModalProps) {
  const estimatedTotal = estimateConfigCount(sweepSpace);
  const paramKeys = Object.keys(sweepSpace.parameters);

  const getParamSummary = (param: ParameterRange): string => {
    if (param.choices && param.choices.length > 0) {
      return param.choices.map((c) => String(c)).join(", ");
    }
    if (param.min !== undefined && param.max !== undefined) {
      const step = param.step ? ` (step: ${param.step})` : "";
      return `${param.min} - ${param.max}${step}`;
    }
    return "—";
  };

  return (
    <Modal open={open} onClose={onClose} title={sweepSpace.name}>
      <div className="space-y-5">
        {/* Strategy & Config Count */}
        <div className="flex items-center gap-3">
          <Badge tone="promoted">{strategyLabels[sweepSpace.strategy]}</Badge>
          {estimatedTotal !== Infinity && (
            <span className="text-body-small text-muted">
              {estimatedTotal} possible configurations
            </span>
          )}
        </div>

        {/* Parameters */}
        <div>
          <label className="block text-body-small text-muted mb-2">
            Parameters ({paramKeys.length})
          </label>
          <div className="space-y-2">
            {paramKeys.map((key) => {
              const param = sweepSpace.parameters[key];
              return (
                <Card key={key} className="bg-panel">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-body-strong text-ink">{key}</span>
                      <span className="text-body-small text-muted ml-2">
                        ({param.type})
                      </span>
                    </div>
                    <code className="px-2 py-1 bg-card rounded text-body-small text-ink">
                      {getParamSummary(param)}
                    </code>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Constraints */}
        {sweepSpace.constraints && Object.keys(sweepSpace.constraints).length > 0 && (
          <div>
            <label className="block text-body-small text-muted mb-1.5">Constraints</label>
            <div className="p-3 bg-panel border border-line rounded-sm">
              <pre className="text-body-small text-ink font-mono overflow-x-auto">
                {JSON.stringify(sweepSpace.constraints, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Metadata */}
        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Created</span>
              <span className="text-body text-ink">
                {new Date(sweepSpace.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <ModalFooter onCancel={onClose}>
        <div className="flex gap-2 w-full justify-between">
          <Button variant="secondary" onClick={onDelete}>
            Delete
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onEdit}>
              Edit
            </Button>
            <Button variant="primary" icon={Expand} onClick={onExpand}>
              Expand
            </Button>
          </div>
        </div>
      </ModalFooter>
    </Modal>
  );
}
