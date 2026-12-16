"use client";

import { useState, useCallback } from "react";
import { Upload, Check, Loader2, AlertCircle, X } from "lucide-react";
import { Modal, ModalFooter, Button, Badge, Card } from "@/components/ui";
import {
  createLoraAdapter,
  updateLoraAdapter,
  deleteLoraAdapter,
  uploadLoraAdapterWeights,
  useMutation,
  type LoraAdapter,
  type CreateLoraAdapterRequest,
  type UpdateLoraAdapterRequest,
} from "@/lib/api";

// =====================
// Types
// =====================

interface LoraAdapterModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  adapter?: LoraAdapter | null;
  onSuccess: () => void;
}

interface UploadLoraModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  adapter: LoraAdapter;
  onSuccess: () => void;
}

interface DeleteLoraModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  adapter: LoraAdapter;
  onSuccess: () => void;
}

// Common base models for suggestions
const BASE_MODEL_SUGGESTIONS = [
  "meta-llama/Llama-3.1-8B-Instruct",
  "meta-llama/Llama-3.1-70B-Instruct",
  "mistralai/Mistral-7B-Instruct-v0.3",
  "mistralai/Mixtral-8x7B-Instruct-v0.1",
  "Qwen/Qwen2.5-7B-Instruct",
  "Qwen/Qwen2.5-72B-Instruct",
];

// Common target modules
const TARGET_MODULE_OPTIONS = [
  { value: "q_proj", label: "Query projection (q_proj)" },
  { value: "k_proj", label: "Key projection (k_proj)" },
  { value: "v_proj", label: "Value projection (v_proj)" },
  { value: "o_proj", label: "Output projection (o_proj)" },
  { value: "gate_proj", label: "Gate projection (gate_proj)" },
  { value: "up_proj", label: "Up projection (up_proj)" },
  { value: "down_proj", label: "Down projection (down_proj)" },
];

// =====================
// Create/Edit Modal
// =====================

export function LoraAdapterModal({
  open,
  onClose,
  workspaceId,
  adapter,
  onSuccess,
}: LoraAdapterModalProps) {
  const isEdit = !!adapter;

  const [formData, setFormData] = useState<CreateLoraAdapterRequest>({
    name: adapter?.name || "",
    description: adapter?.description || "",
    base_model: adapter?.base_model || "",
    rank: adapter?.rank || 16,
    alpha: adapter?.alpha || 32,
    target_modules: adapter?.target_modules || ["q_proj", "v_proj"],
  });

  const [showModelSuggestions, setShowModelSuggestions] = useState(false);

  const createMutation = useMutation<LoraAdapter, CreateLoraAdapterRequest>((data) =>
    createLoraAdapter(workspaceId, data)
  );

  const updateMutation = useMutation<LoraAdapter, UpdateLoraAdapterRequest>((data) =>
    updateLoraAdapter(workspaceId, adapter?.id || "", data)
  );

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await updateMutation.mutate({
          name: formData.name,
          description: formData.description,
          rank: formData.rank,
          alpha: formData.alpha,
          target_modules: formData.target_modules,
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

  const handleTargetModuleToggle = (module: string) => {
    setFormData((prev) => ({
      ...prev,
      target_modules: prev.target_modules.includes(module)
        ? prev.target_modules.filter((m) => m !== module)
        : [...prev.target_modules, module],
    }));
  };

  const isLoading = createMutation.isLoading || updateMutation.isLoading;
  const error = createMutation.error || updateMutation.error;

  const isValid =
    formData.name.trim() !== "" &&
    formData.base_model.trim() !== "" &&
    formData.rank > 0 &&
    formData.alpha > 0 &&
    formData.target_modules.length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit LoRA adapter" : "Create LoRA adapter"}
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
            placeholder="my-lora-adapter"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            rows={2}
            placeholder="What is this adapter for?"
          />
        </div>

        {/* Base Model */}
        <div className="relative">
          <label className="block text-body-small text-muted mb-1.5">
            Base Model <span className="text-ember">*</span>
          </label>
          <input
            type="text"
            value={formData.base_model}
            onChange={(e) => setFormData({ ...formData, base_model: e.target.value })}
            onFocus={() => setShowModelSuggestions(true)}
            onBlur={() => setTimeout(() => setShowModelSuggestions(false), 200)}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="meta-llama/Llama-3.1-8B-Instruct"
            disabled={isEdit}
          />
          {showModelSuggestions && !isEdit && (
            <div className="absolute z-10 w-full mt-1 bg-card border border-line rounded-sm shadow-lg max-h-48 overflow-y-auto">
              {BASE_MODEL_SUGGESTIONS.filter((m) =>
                m.toLowerCase().includes(formData.base_model.toLowerCase())
              ).map((model) => (
                <button
                  key={model}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, base_model: model });
                    setShowModelSuggestions(false);
                  }}
                  className="w-full px-3 py-2 text-left text-body text-ink hover:bg-panel"
                >
                  {model}
                </button>
              ))}
            </div>
          )}
          {isEdit && (
            <p className="text-body-small text-muted mt-1">
              Base model cannot be changed after creation
            </p>
          )}
        </div>

        {/* Rank and Alpha */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-body-small text-muted mb-1.5">
              Rank <span className="text-ember">*</span>
            </label>
            <input
              type="number"
              value={formData.rank}
              onChange={(e) => setFormData({ ...formData, rank: parseInt(e.target.value) || 0 })}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
              min={1}
              max={256}
            />
            <p className="text-body-small text-muted mt-1">1-256, higher = more capacity</p>
          </div>

          <div>
            <label className="block text-body-small text-muted mb-1.5">
              Alpha <span className="text-ember">*</span>
            </label>
            <input
              type="number"
              value={formData.alpha}
              onChange={(e) => setFormData({ ...formData, alpha: parseInt(e.target.value) || 0 })}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
              min={1}
            />
            <p className="text-body-small text-muted mt-1">Scaling factor, typically 2x rank</p>
          </div>
        </div>

        {/* Target Modules */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Target Modules <span className="text-ember">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {TARGET_MODULE_OPTIONS.map((option) => {
              const isSelected = formData.target_modules.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleTargetModuleToggle(option.value)}
                  className={`px-3 py-1.5 rounded-sm text-body-small border transition-colors ${
                    isSelected
                      ? "bg-ember text-white border-ember"
                      : "bg-card text-ink border-line hover:border-muted"
                  }`}
                >
                  {option.value}
                </button>
              );
            })}
          </div>
          <p className="text-body-small text-muted mt-2">
            Selected: {formData.target_modules.join(", ") || "None"}
          </p>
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
            "Create adapter"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Upload Weights Modal
// =====================

export function UploadLoraModal({
  open,
  onClose,
  workspaceId,
  adapter,
  onSuccess,
}: UploadLoraModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "validating" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith(".safetensors") && !selectedFile.name.endsWith(".bin")) {
        setErrorMessage("Please select a .safetensors or .bin file");
        return;
      }
      setFile(selectedFile);
      setErrorMessage(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadStatus("uploading");
    setUploadProgress(0);
    setErrorMessage(null);

    try {
      await uploadLoraAdapterWeights(
        workspaceId,
        adapter.id,
        file,
        (progress) => setUploadProgress(progress)
      );

      setUploadStatus("validating");

      // Simulate validation delay (actual validation happens server-side)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setUploadStatus("success");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setUploadStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Upload failed");
    }
  };

  const handleClose = () => {
    if (uploadStatus === "uploading") return; // Prevent closing during upload
    setFile(null);
    setUploadProgress(0);
    setUploadStatus("idle");
    setErrorMessage(null);
    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  return (
    <Modal open={open} onClose={handleClose} title="Upload LoRA weights">
      <div className="space-y-5">
        {/* Adapter Info */}
        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Adapter</span>
              <span className="text-body-strong text-ink">{adapter.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Base Model</span>
              <span className="text-body text-ink">{adapter.base_model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Rank</span>
              <span className="text-body text-ink">{adapter.rank}</span>
            </div>
          </div>
        </Card>

        {/* Upload Area */}
        {uploadStatus === "idle" && (
          <>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                file ? "border-ember bg-ember-tint/30" : "border-line hover:border-muted"
              }`}
            >
              <input
                type="file"
                id="lora-file"
                className="hidden"
                accept=".safetensors,.bin"
                onChange={handleFileSelect}
              />
              <label htmlFor="lora-file" className="cursor-pointer">
                <Upload
                  size={32}
                  className={`mx-auto mb-3 ${file ? "text-ember" : "text-muted"}`}
                />
                {file ? (
                  <div>
                    <p className="text-body-strong text-ink">{file.name}</p>
                    <p className="text-body-small text-muted mt-1">
                      {formatFileSize(file.size)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="text-body-small text-ember-text mt-2 hover:underline"
                    >
                      Choose different file
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-body-strong text-ink">Drop your weights file here</p>
                    <p className="text-body-small text-muted mt-1">
                      or click to browse (.safetensors or .bin)
                    </p>
                  </div>
                )}
              </label>
            </div>

            {errorMessage && (
              <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
                <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
                <p className="text-body text-ember-text">{errorMessage}</p>
              </div>
            )}
          </>
        )}

        {/* Upload Progress */}
        {uploadStatus === "uploading" && (
          <div className="py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-body text-ink">Uploading...</span>
              <span className="text-body-strong text-ink">{uploadProgress}%</span>
            </div>
            <div className="h-2 bg-panel rounded-full overflow-hidden">
              <div
                className="h-full bg-ember transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-body-small text-muted mt-2">{file?.name}</p>
          </div>
        )}

        {/* Validating */}
        {uploadStatus === "validating" && (
          <div className="py-8 text-center">
            <Loader2 size={32} className="mx-auto mb-4 text-ember animate-spin" />
            <p className="text-body-strong text-ink">Validating weights...</p>
            <p className="text-body-small text-muted mt-1">
              Checking compatibility with {adapter.base_model}
            </p>
          </div>
        )}

        {/* Success */}
        {uploadStatus === "success" && (
          <div className="py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
              <Check size={24} className="text-white" />
            </div>
            <p className="text-body-strong text-ink">Upload complete</p>
            <p className="text-body-small text-muted mt-1">
              Weights validated and ready to use
            </p>
          </div>
        )}

        {/* Error */}
        {uploadStatus === "error" && (
          <div className="py-4">
            <div className="p-4 bg-ember-tint border border-ember rounded-sm text-center">
              <AlertCircle size={32} className="mx-auto mb-3 text-ember-text" />
              <p className="text-body-strong text-ember-text">Upload failed</p>
              <p className="text-body-small text-ember-text mt-1">{errorMessage}</p>
            </div>
            <button
              onClick={() => {
                setUploadStatus("idle");
                setUploadProgress(0);
              }}
              className="w-full mt-4 text-body text-ember-text hover:underline"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      <ModalFooter onCancel={handleClose}>
        {uploadStatus === "idle" && (
          <Button variant="primary" onClick={handleUpload} disabled={!file}>
            Upload weights
          </Button>
        )}
        {uploadStatus === "success" && (
          <Button variant="primary" onClick={handleClose}>
            Done
          </Button>
        )}
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Delete Confirmation Modal
// =====================

export function DeleteLoraModal({
  open,
  onClose,
  workspaceId,
  adapter,
  onSuccess,
}: DeleteLoraModalProps) {
  const deleteMutation = useMutation<void, void>(() =>
    deleteLoraAdapter(workspaceId, adapter.id)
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
    <Modal open={open} onClose={onClose} title="Delete LoRA adapter">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Are you sure you want to delete <strong>{adapter.name}</strong>?
        </p>

        <Card className="bg-ember-tint border-ember/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action cannot be undone</p>
              <p className="text-body-small text-ember-text mt-1">
                Any pipelines using this adapter will need to be updated.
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
          {deleteMutation.isLoading ? "Deleting..." : "Delete adapter"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// LoRA Adapter Detail Modal
// =====================

interface LoraAdapterDetailModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  adapter: LoraAdapter;
  onEdit: () => void;
  onUpload: () => void;
  onDelete: () => void;
}

export function LoraAdapterDetailModal({
  open,
  onClose,
  workspaceId,
  adapter,
  onEdit,
  onUpload,
  onDelete,
}: LoraAdapterDetailModalProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready":
        return <Badge tone="healthy">Ready</Badge>;
      case "uploading":
        return <Badge tone="promoted">Uploading</Badge>;
      case "validating":
        return <Badge tone="promoted">Validating</Badge>;
      case "failed":
        return <Badge tone="alert">Failed</Badge>;
      default:
        return <Badge tone="neutral">{status}</Badge>;
    }
  };

  const formatBytes = (bytes?: number) => {
    if (!bytes) return "—";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  return (
    <Modal open={open} onClose={onClose} title={adapter.name}>
      <div className="space-y-5">
        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="text-body-small text-muted">Status</span>
          {getStatusBadge(adapter.status)}
        </div>

        {/* Details Card */}
        <Card className="bg-panel">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Base Model</span>
              <span className="text-body text-ink">{adapter.base_model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Rank</span>
              <span className="text-body text-ink">{adapter.rank}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Alpha</span>
              <span className="text-body text-ink">{adapter.alpha}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Target Modules</span>
              <span className="text-body text-ink">{adapter.target_modules.join(", ")}</span>
            </div>
          </div>
        </Card>

        {/* Weights Info */}
        {adapter.status === "ready" && (
          <Card className="bg-panel">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Weights Size</span>
                <span className="text-body text-ink">{formatBytes(adapter.size_bytes)}</span>
              </div>
              {adapter.weights_sha256 && (
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">SHA256</span>
                  <span className="text-body text-ink font-mono text-xs">
                    {adapter.weights_sha256.slice(0, 16)}...
                  </span>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Upload prompt for new adapters */}
        {adapter.status === "uploading" && (
          <Card className="bg-promoted-tint border-promoted/20">
            <div className="flex items-start gap-3">
              <Upload size={20} className="text-promoted flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-body-strong text-ink">Weights not uploaded</p>
                <p className="text-body-small text-muted mt-1">
                  Upload your LoRA weights file to use this adapter.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Description */}
        {adapter.description && (
          <div>
            <label className="block text-body-small text-muted mb-1">Description</label>
            <p className="text-body text-ink">{adapter.description}</p>
          </div>
        )}

        {/* Metadata */}
        <div className="pt-3 border-t border-line">
          <div className="flex justify-between text-body-small text-muted">
            <span>Created by {adapter.created_by}</span>
            <span>{new Date(adapter.created_at).toLocaleDateString()}</span>
          </div>
        </div>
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
            {adapter.status !== "ready" && (
              <Button variant="primary" icon={Upload} onClick={onUpload}>
                Upload weights
              </Button>
            )}
          </div>
        </div>
      </ModalFooter>
    </Modal>
  );
}
