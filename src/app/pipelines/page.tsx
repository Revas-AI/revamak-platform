"use client";

import { useState, useCallback } from "react";
import { Plus, GitBranch, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, ListRow, ListRowGroup, DataTable, EmptyState, Modal, ModalFooter, Button } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { usePipelines, useMutation, createPipeline, type Pipeline, type CreatePipelineRequest } from "@/lib/api";

type Tone = "healthy" | "alert" | "neutral" | "promoted";

// Unified display type for the table
interface PipelineDisplay {
  id: string;
  name: string;
  slug: string;
  config: string;
  lastUpdated: string;
  statusTone: Tone;
  statusLabel: string;
}

function mapApiToPipelineDisplay(pipeline: Pipeline): PipelineDisplay {
  const statusTone: Tone = pipeline.status === "active" ? "healthy"
    : pipeline.status === "archived" ? "neutral"
    : "promoted";
  const statusLabel = pipeline.status.charAt(0).toUpperCase() + pipeline.status.slice(1);

  return {
    id: pipeline.id,
    name: pipeline.name,
    slug: pipeline.slug,
    config: `${pipeline.base_model} · ${pipeline.quantization || "fp16"}`,
    lastUpdated: new Date(pipeline.updated_at).toLocaleDateString(),
    statusTone,
    statusLabel,
  };
}

// Skeleton loader for table
function TableSkeleton({ rows, columns }: { rows: number; columns: number }) {
  return (
    <div className="animate-pulse">
      <div className="flex gap-4 px-4 py-3 border-b border-line">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-4 bg-panel rounded flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 px-4 py-4 border-b border-line last:border-b-0">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="h-4 bg-panel rounded flex-1"
              style={{ maxWidth: colIndex === 0 ? "120px" : undefined }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function PipelinesPage() {
  const isEmpty = useShowEmpty();
  const { currentWorkspace } = useWorkspace();
  const workspaceId = currentWorkspace?.id || "";

  // API data
  const { data: apiPipelines, isLoading, error, refetch } = usePipelines(workspaceId, undefined, {
    enabled: !!workspaceId,
  });

  // Create pipeline mutation
  const createMutation = useMutation<Pipeline, CreatePipelineRequest>((data) =>
    createPipeline(workspaceId, data)
  );

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState<CreatePipelineRequest>({
    name: "",
    slug: "",
    description: "",
    base_model: "",
    quantization: "fp16",
    context_length: 4096,
    task_type: "generation",
  });

  // Transform to unified display type
  const pipelines: PipelineDisplay[] = (apiPipelines || []).map(mapApiToPipelineDisplay);

  const handleCreatePipeline = useCallback(async () => {
    try {
      // Auto-generate slug from name if not provided
      const slug = formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      await createMutation.mutate({ ...formData, slug });
      setShowCreateModal(false);
      setFormData({ name: "", slug: "", description: "", base_model: "", quantization: "fp16", context_length: 4096, task_type: "generation" });
      refetch();
    } catch {
      // Error is handled by the mutation hook
    }
  }, [createMutation, formData, refetch]);

  const handleOpenCreateModal = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  if (isEmpty || (pipelines.length === 0 && !isLoading)) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Pipelines"
        action={{ label: "New pipeline", icon: Plus, onClick: handleOpenCreateModal }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={GitBranch}
            title="No pipelines yet"
            description="Pipelines define your model configs as code. Create a pipeline to version, review, and deploy configs with git-like workflows."
            action={{
              label: "Create your first pipeline",
              icon: Plus,
              onClick: handleOpenCreateModal,
            }}
            secondaryAction={{
              label: "Import from YAML",
            }}
          />
        </Card>

        <CreatePipelineModal
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleCreatePipeline}
          isLoading={createMutation.isLoading}
          error={createMutation.error?.message}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Pipelines"
      action={{ label: "New pipeline", icon: Plus, onClick: handleOpenCreateModal }}
    >
      <div className="space-y-6">
        {/* Error state */}
        {error && (
          <Card className="p-4 bg-ember-tint border border-ember">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-ember-text" />
              <p className="text-ember-text">Failed to load pipelines: {error.message}</p>
            </div>
          </Card>
        )}

        {/* Pipelines list */}
        <Card>
          <SectionHeader
            title="All pipelines"
            subtitle={isLoading ? "Loading..." : `${pipelines.length} pipelines`}
          />

          {/* Loading skeleton */}
          {isLoading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : (
            <>
              {/* Table for desktop/tablet */}
              <div className="hidden md:block">
                <DataTable
                  columns={[
                    {
                      key: "name",
                      header: "Pipeline",
                      className: "w-1/4",
                      render: (item: PipelineDisplay) => (
                        <Link href={`/pipelines/${item.slug}`} className="text-ember-text hover:underline">
                          {item.name}
                        </Link>
                      ),
                    },
                    {
                      key: "config",
                      header: "Config",
                      render: (item: PipelineDisplay) => item.config,
                    },
                    {
                      key: "lastUpdated",
                      header: "Last updated",
                      render: (item: PipelineDisplay) => item.lastUpdated,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (item: PipelineDisplay) => (
                        <Badge tone={item.statusTone}>{item.statusLabel}</Badge>
                      ),
                    },
                  ]}
                  data={pipelines}
                  keyField="id"
                />
              </div>

              {/* List rows for phone */}
              <div className="md:hidden">
                <ListRowGroup>
                  {pipelines.map((pipeline) => (
                    <Link key={pipeline.id} href={`/pipelines/${pipeline.slug}`}>
                      <ListRow
                        title={pipeline.name}
                        meta={`${pipeline.config} · ${pipeline.lastUpdated}`}
                        trailing={<Badge tone={pipeline.statusTone}>{pipeline.statusLabel}</Badge>}
                      />
                    </Link>
                  ))}
                </ListRowGroup>
              </div>
            </>
          )}
        </Card>
      </div>

      <CreatePipelineModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleCreatePipeline}
        isLoading={createMutation.isLoading}
        error={createMutation.error?.message}
      />
    </AppShell>
  );
}

// =====================
// Create Pipeline Modal
// =====================

interface CreatePipelineModalProps {
  open: boolean;
  onClose: () => void;
  formData: CreatePipelineRequest;
  setFormData: (data: CreatePipelineRequest) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error?: string;
}

function CreatePipelineModal({
  open,
  onClose,
  formData,
  setFormData,
  onSubmit,
  isLoading,
  error,
}: CreatePipelineModalProps) {
  return (
    <Modal open={open} title="Create pipeline" onClose={onClose} size="large">
      <div className="space-y-5">
        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body text-ember-text">{error}</p>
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
            placeholder="Customer Support Bot"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Slug <span className="text-muted">(auto-generated if empty)</span>
          </label>
          <input
            type="text"
            value={formData.slug || ""}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="customer-support-bot"
          />
          <p className="text-body-small text-muted mt-1">
            URL-friendly identifier. Only lowercase letters, numbers, and hyphens.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Description</label>
          <textarea
            value={formData.description || ""}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="What does this pipeline do?"
            rows={2}
          />
        </div>

        {/* Base Model */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">
            Base Model <span className="text-ember">*</span>
          </label>
          <input
            type="text"
            value={formData.base_model}
            onChange={(e) => setFormData({ ...formData, base_model: e.target.value })}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember focus:border-transparent"
            placeholder="meta-llama/Llama-3.1-8B-Instruct"
          />
        </div>

        {/* Two columns for Quantization and Context Length */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-body-small text-muted mb-1.5">Quantization</label>
            <select
              value={formData.quantization || "fp16"}
              onChange={(e) => setFormData({ ...formData, quantization: e.target.value as "fp16" | "int8" | "int4" | "awq" | "gptq" })}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
            >
              <option value="fp16">FP16 (Full Precision)</option>
              <option value="int8">INT8</option>
              <option value="int4">INT4</option>
              <option value="awq">AWQ</option>
              <option value="gptq">GPTQ</option>
            </select>
          </div>

          <div>
            <label className="block text-body-small text-muted mb-1.5">Context Length</label>
            <select
              value={formData.context_length || 4096}
              onChange={(e) => setFormData({ ...formData, context_length: parseInt(e.target.value) })}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
            >
              <option value={2048}>2,048 tokens</option>
              <option value={4096}>4,096 tokens</option>
              <option value={8192}>8,192 tokens</option>
              <option value={16384}>16,384 tokens</option>
              <option value={32768}>32,768 tokens</option>
              <option value={65536}>65,536 tokens</option>
              <option value={131072}>131,072 tokens</option>
            </select>
          </div>
        </div>

        {/* Task Type */}
        <div>
          <label className="block text-body-small text-muted mb-1.5">Task Type</label>
          <select
            value={formData.task_type}
            onChange={(e) => setFormData({ ...formData, task_type: e.target.value as "generation" | "classification" | "embedding" })}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink focus:outline-none focus:ring-2 focus:ring-ember"
          >
            <option value="generation">Generation</option>
            <option value="classification">Classification</option>
            <option value="embedding">Embedding</option>
          </select>
        </div>
      </div>

      <ModalFooter onCancel={onClose}>
        <Button
          variant="primary"
          onClick={onSubmit}
          disabled={isLoading || !formData.name || !formData.base_model}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating...
            </>
          ) : (
            "Create pipeline"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
