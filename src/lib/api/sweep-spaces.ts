// Sweep Space API functions

import { api } from "./client";
import type {
  SweepSpace,
  CreateSweepSpaceRequest,
  UpdateSweepSpaceRequest,
  ExpandSweepSpaceParams,
  ExpandedConfig,
} from "./types";

// =====================
// Sweep Spaces for Pipeline
// =====================

export async function listPipelineSweepSpaces(
  workspaceId: string,
  pipelineId: string
): Promise<SweepSpace[]> {
  return api.get<SweepSpace[]>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/sweep-spaces`
  );
}

export async function createSweepSpace(
  workspaceId: string,
  pipelineId: string,
  data: CreateSweepSpaceRequest
): Promise<SweepSpace> {
  return api.post<SweepSpace>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/sweep-spaces`,
    data
  );
}

// =====================
// Sweep Space CRUD (standalone)
// =====================

export async function getSweepSpace(
  spaceId: string
): Promise<SweepSpace> {
  return api.get<SweepSpace>(
    `/api/v1/sweep-spaces/${spaceId}`
  );
}

export async function updateSweepSpace(
  spaceId: string,
  data: UpdateSweepSpaceRequest
): Promise<SweepSpace> {
  return api.put<SweepSpace>(
    `/api/v1/sweep-spaces/${spaceId}`,
    data
  );
}

export async function deleteSweepSpace(
  spaceId: string
): Promise<void> {
  return api.delete<void>(
    `/api/v1/sweep-spaces/${spaceId}`
  );
}

// =====================
// Sweep Space Expansion
// =====================

export async function expandSweepSpace(
  spaceId: string,
  params?: ExpandSweepSpaceParams
): Promise<ExpandedConfig[]> {
  return api.post<ExpandedConfig[]>(
    `/api/v1/sweep-spaces/${spaceId}/expand`,
    undefined,
    { max_configs: params?.max_configs }
  );
}

// =====================
// Helper: Estimate config count
// =====================

export function estimateConfigCount(space: SweepSpace): number {
  const { parameters, strategy } = space;

  if (strategy === "grid") {
    // Grid search: product of all parameter choices
    return Object.values(parameters).reduce((count, param) => {
      if (param.choices) {
        return count * param.choices.length;
      }
      if (param.type === "range" && param.min !== undefined && param.max !== undefined) {
        const step = param.step || 1;
        return count * Math.floor((param.max - param.min) / step + 1);
      }
      return count;
    }, 1);
  }

  // For random/bayesian, return max as it depends on config
  return Infinity;
}

// =====================
// Helper: Validate parameter ranges
// =====================

export interface ValidationError {
  field: string;
  message: string;
}

export function validateSweepSpace(
  data: CreateSweepSpaceRequest | UpdateSweepSpaceRequest
): ValidationError[] {
  const errors: ValidationError[] = [];

  if ("parameters" in data && data.parameters) {
    Object.entries(data.parameters).forEach(([name, param]) => {
      if (param.type === "range") {
        if (param.min === undefined || param.max === undefined) {
          errors.push({
            field: `parameters.${name}`,
            message: "Range type requires min and max values",
          });
        } else if (param.min >= param.max) {
          errors.push({
            field: `parameters.${name}`,
            message: "Min must be less than max",
          });
        }
      }

      if (param.type === "choice" && (!param.choices || param.choices.length === 0)) {
        errors.push({
          field: `parameters.${name}`,
          message: "Choice type requires at least one option",
        });
      }
    });
  }

  return errors;
}
