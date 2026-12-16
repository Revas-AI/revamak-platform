// Guardrail API functions

import { api } from "./client";
import type {
  Guardrail,
  CreateGuardrailRequest,
  UpdateGuardrailRequest,
  TestGuardrailRequest,
  TestGuardrailResponse,
  ListGuardrailsParams,
} from "./types";

// =====================
// Guardrails CRUD
// =====================

export async function listGuardrails(
  workspaceId: string,
  params?: ListGuardrailsParams
): Promise<Guardrail[]> {
  return api.get<Guardrail[]>(
    `/api/v1/workspaces/${workspaceId}/guardrails`,
    params
  );
}

export async function createGuardrail(
  workspaceId: string,
  data: CreateGuardrailRequest
): Promise<Guardrail> {
  return api.post<Guardrail>(
    `/api/v1/workspaces/${workspaceId}/guardrails`,
    data
  );
}

export async function getGuardrail(
  workspaceId: string,
  guardrailId: string
): Promise<Guardrail> {
  return api.get<Guardrail>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}`
  );
}

export async function updateGuardrail(
  workspaceId: string,
  guardrailId: string,
  data: UpdateGuardrailRequest
): Promise<Guardrail> {
  return api.put<Guardrail>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}`,
    data
  );
}

export async function deleteGuardrail(
  workspaceId: string,
  guardrailId: string
): Promise<void> {
  return api.delete<void>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}`
  );
}

// =====================
// Guardrail Actions
// =====================

export async function enableGuardrail(
  workspaceId: string,
  guardrailId: string
): Promise<Guardrail> {
  return api.post<Guardrail>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}/enable`
  );
}

export async function disableGuardrail(
  workspaceId: string,
  guardrailId: string
): Promise<Guardrail> {
  return api.post<Guardrail>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}/disable`
  );
}

export async function testGuardrail(
  workspaceId: string,
  guardrailId: string,
  data: TestGuardrailRequest
): Promise<TestGuardrailResponse> {
  return api.post<TestGuardrailResponse>(
    `/api/v1/workspaces/${workspaceId}/guardrails/${guardrailId}/test`,
    data
  );
}

// =====================
// Guardrail by Pipeline
// =====================

export async function listPipelineGuardrails(
  workspaceId: string,
  pipelineId: string,
  enabledOnly = true
): Promise<Guardrail[]> {
  const guardrails = await listGuardrails(workspaceId, {
    enabled: enabledOnly ? true : undefined,
  });

  // Filter guardrails that belong to this pipeline or are workspace-wide
  return guardrails.filter(
    (g) => g.pipeline_id === pipelineId || !g.pipeline_id
  );
}
