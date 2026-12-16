// Prompt Template API functions

import { api } from "./client";
import type {
  PromptTemplate,
  PromptTemplateVersion,
  CreatePromptTemplateRequest,
  UpdatePromptTemplateRequest,
  RenderPromptRequest,
  RenderPromptResponse,
} from "./types";

// =====================
// Prompt Templates CRUD
// =====================

export async function listPromptTemplates(
  workspaceId: string
): Promise<PromptTemplate[]> {
  return api.get<PromptTemplate[]>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates`
  );
}

export async function createPromptTemplate(
  workspaceId: string,
  data: CreatePromptTemplateRequest
): Promise<PromptTemplate> {
  return api.post<PromptTemplate>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates`,
    data
  );
}

export async function getPromptTemplate(
  workspaceId: string,
  templateId: string
): Promise<PromptTemplate> {
  return api.get<PromptTemplate>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}`
  );
}

export async function updatePromptTemplate(
  workspaceId: string,
  templateId: string,
  data: UpdatePromptTemplateRequest
): Promise<PromptTemplate> {
  return api.put<PromptTemplate>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}`,
    data
  );
}

export async function deletePromptTemplate(
  workspaceId: string,
  templateId: string
): Promise<void> {
  return api.delete<void>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}`
  );
}

// =====================
// Prompt Template Versions
// =====================

export async function listPromptTemplateVersions(
  workspaceId: string,
  templateId: string
): Promise<PromptTemplateVersion[]> {
  return api.get<PromptTemplateVersion[]>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}/versions`
  );
}

export async function getPromptTemplateVersion(
  workspaceId: string,
  templateId: string,
  version: number
): Promise<PromptTemplateVersion> {
  return api.get<PromptTemplateVersion>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}/versions/${version}`
  );
}

// =====================
// Prompt Rendering
// =====================

export async function renderPromptTemplate(
  workspaceId: string,
  templateId: string,
  variables: Record<string, string>
): Promise<string> {
  const response = await api.post<RenderPromptResponse>(
    `/api/v1/workspaces/${workspaceId}/prompt-templates/${templateId}/render`,
    { variables } as RenderPromptRequest
  );
  return response.rendered;
}

// =====================
// Prompt Template by Pipeline
// =====================

export async function listPipelinePromptTemplates(
  workspaceId: string,
  pipelineId: string
): Promise<PromptTemplate[]> {
  const templates = await listPromptTemplates(workspaceId);

  // Filter templates that belong to this pipeline or are workspace-wide
  return templates.filter(
    (t) => t.pipeline_id === pipelineId || !t.pipeline_id
  );
}

// =====================
// Helper: Extract variables from template
// =====================

export function extractVariables(template: string): string[] {
  const regex = /\{\{([^}]+)\}\}/g;
  const variables: string[] = [];
  let match;

  while ((match = regex.exec(template)) !== null) {
    const variable = match[1].trim();
    if (!variables.includes(variable)) {
      variables.push(variable);
    }
  }

  return variables;
}

// =====================
// Helper: Preview rendered template (client-side)
// =====================

export function previewRender(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const trimmedKey = key.trim();
    return variables[trimmedKey] ?? match;
  });
}
