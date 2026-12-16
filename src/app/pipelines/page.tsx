"use client";

import { useState, useCallback } from "react";
import { Plus, GitBranch, Loader2 } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, ListRow, ListRowGroup, DataTable, EmptyState, Modal, ModalFooter } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { usePipelines, useMutation, createPipeline, type Pipeline, type CreatePipelineRequest, type PipelineStatus } from "@/lib/api";
import { pipelines as mockPipelines, type Tone } from "@/lib/mock";

// Use API or mock data based on environment
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true" || true;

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

function mapMockToPipelineDisplay(mock: typeof mockPipelines[number]): PipelineDisplay {
  return {
    id: mock.name,
    name: mock.name,
    slug: mock.name,
    config: mock.config,
    lastUpdated: mock.lastSweep,
    statusTone: mock.status.tone,
    statusLabel: mock.status.label,
  };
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
    config: `${pipeline.base_model} · ${pipeline.quantization}`,
    lastUpdated: new Date(pipeline.updated_at).toLocaleDateString(),
    statusTone,
    statusLabel,
  };
}

export default function PipelinesPage() {
  const isEmpty = useShowEmpty();
  const { currentWorkspace } = useWorkspace();
  const workspaceId = currentWorkspace?.id || "";

  // API data (disabled when using mock)
  const { data: apiPipelines, isLoading, error, refetch } = usePipelines(workspaceId, undefined, {
    enabled: !USE_MOCK && !!workspaceId,
  });

  // Create pipeline mutation
  const createMutation = useMutation<Pipeline, CreatePipelineRequest>((data) =>
    createPipeline(workspaceId, data)
  );

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState<CreatePipelineRequest>({
    name: "",
    description: "",
    base_model: "",
    task_type: "generation",
  });

  // Transform to unified display type
  const pipelines: PipelineDisplay[] = USE_MOCK
    ? mockPipelines.map(mapMockToPipelineDisplay)
    : (apiPipelines || []).map(mapApiToPipelineDisplay);

  const handleCreatePipeline = useCallback(async () => {
    try {
      await createMutation.mutate(formData);
      setShowCreateModal(false);
      setFormData({ name: "", description: "", base_model: "", task_type: "generation" });
      refetch();
    } catch {
      // Error is handled by the mutation hook
    }
  }, [createMutation, formData, refetch]);

  const handleOpenCreateModal = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  if (isEmpty || (!USE_MOCK && pipelines.length === 0 && !isLoading)) {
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
        {/* Loading state */}
        {isLoading && (
          <Card className="p-8 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted" />
          </Card>
        )}

        {/* Error state */}
        {error && (
          <Card className="p-4 border-alert bg-alert/10">
            <p className="text-alert">Failed to load pipelines: {error.message}</p>
          </Card>
        )}

        {/* Pipelines list */}
        {!isLoading && !error && (
          <Card>
            <SectionHeader
              title="All pipelines"
              subtitle={`${pipelines.length} pipelines`}
            />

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
          </Card>
        )}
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
    <Modal open={open} title="Create pipeline" onClose={onClose}>
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-alert/10 border border-alert rounded-md">
            <p className="text-sm text-alert">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-md bg-card focus:outline-none focus:ring-2 focus:ring-ember"
            placeholder="my-pipeline"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={formData.description || ""}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-md bg-card focus:outline-none focus:ring-2 focus:ring-ember"
            placeholder="What does this pipeline do?"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Base Model</label>
          <input
            type="text"
            value={formData.base_model}
            onChange={(e) => setFormData({ ...formData, base_model: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-md bg-card focus:outline-none focus:ring-2 focus:ring-ember"
            placeholder="meta-llama/Llama-3.1-8B-Instruct"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Task Type</label>
          <select
            value={formData.task_type}
            onChange={(e) => setFormData({ ...formData, task_type: e.target.value as "generation" | "classification" | "embedding" })}
            className="w-full px-3 py-2 border border-line rounded-md bg-card focus:outline-none focus:ring-2 focus:ring-ember"
          >
            <option value="generation">Generation</option>
            <option value="classification">Classification</option>
            <option value="embedding">Embedding</option>
          </select>
        </div>
      </div>

      <ModalFooter onCancel={onClose}>
        <button
          onClick={onSubmit}
          disabled={isLoading || !formData.name || !formData.base_model}
          className="px-4 py-2 bg-ember text-white rounded-md hover:bg-ember/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Creating..." : "Create pipeline"}
        </button>
      </ModalFooter>
    </Modal>
  );
}
