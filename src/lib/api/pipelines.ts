// Pipeline API functions

import { api } from "./client";
import type {
  Pipeline,
  CreatePipelineRequest,
  UpdatePipelineRequest,
  ListPipelinesParams,
  PipelineVersion,
  CreatePipelineVersionRequest,
  VersionComparison,
  PipelineSpec,
  UpdatePipelineSpecRequest,
  MemoryEstimate,
} from "./types";

// =====================
// Pipelines CRUD
// =====================

export async function listPipelines(
  workspaceId: string,
  params?: ListPipelinesParams
): Promise<Pipeline[]> {
  return api.get<Pipeline[]>(
    `/api/v1/workspaces/${workspaceId}/pipelines`,
    params
  );
}

export async function createPipeline(
  workspaceId: string,
  data: CreatePipelineRequest
): Promise<Pipeline> {
  return api.post<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines`,
    data
  );
}

export async function getPipeline(
  workspaceId: string,
  pipelineId: string
): Promise<Pipeline> {
  return api.get<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}`
  );
}

export async function getPipelineBySlug(
  workspaceId: string,
  slug: string
): Promise<Pipeline> {
  return api.get<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/by-slug/${slug}`
  );
}

export async function updatePipeline(
  workspaceId: string,
  pipelineId: string,
  data: UpdatePipelineRequest
): Promise<Pipeline> {
  return api.put<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}`,
    data
  );
}

export async function deletePipeline(
  workspaceId: string,
  pipelineId: string
): Promise<void> {
  return api.delete<void>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}`
  );
}

export async function archivePipeline(
  workspaceId: string,
  pipelineId: string
): Promise<Pipeline> {
  return api.post<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/archive`
  );
}

export async function activatePipeline(
  workspaceId: string,
  pipelineId: string
): Promise<Pipeline> {
  return api.post<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/activate`
  );
}

// =====================
// Pipeline Versions
// =====================

export async function listPipelineVersions(
  workspaceId: string,
  pipelineId: string
): Promise<PipelineVersion[]> {
  return api.get<PipelineVersion[]>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions`
  );
}

export async function createPipelineVersion(
  workspaceId: string,
  pipelineId: string,
  data: CreatePipelineVersionRequest
): Promise<PipelineVersion> {
  return api.post<PipelineVersion>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions`,
    data
  );
}

export async function getCurrentPipelineVersion(
  workspaceId: string,
  pipelineId: string
): Promise<PipelineVersion> {
  return api.get<PipelineVersion>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions/current`
  );
}

export async function getPipelineVersion(
  workspaceId: string,
  pipelineId: string,
  version: number
): Promise<PipelineVersion> {
  return api.get<PipelineVersion>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions/${version}`
  );
}

export async function setCurrentVersion(
  workspaceId: string,
  pipelineId: string,
  version: number
): Promise<Pipeline> {
  return api.post<Pipeline>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions/${version}/set-current`
  );
}

export async function comparePipelineVersions(
  workspaceId: string,
  pipelineId: string,
  v1: number,
  v2: number
): Promise<VersionComparison> {
  return api.get<VersionComparison>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/versions/compare`,
    { v1, v2 }
  );
}

// =====================
// Pipeline Specs
// =====================

export async function getPipelineSpec(
  versionId: string
): Promise<PipelineSpec> {
  return api.get<PipelineSpec>(
    `/api/v1/pipeline-specs/${versionId}`
  );
}

export async function updatePipelineSpec(
  versionId: string,
  data: UpdatePipelineSpecRequest
): Promise<PipelineSpec> {
  return api.put<PipelineSpec>(
    `/api/v1/pipeline-specs/${versionId}`,
    data
  );
}

// =====================
// Memory Estimation
// =====================

export async function estimateMemory(
  workspaceId: string,
  pipelineId: string
): Promise<MemoryEstimate> {
  return api.get<MemoryEstimate>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/memory-estimate`
  );
}
