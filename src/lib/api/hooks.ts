// React hooks for Pipeline Service API
"use client";

import { useState, useEffect, useCallback } from "react";
import { ApiClientError } from "./client";
import type {
  Pipeline,
  PipelineVersion,
  PipelineSpec,
  LoraAdapter,
  Guardrail,
  PromptTemplate,
  SweepSpace,
  WeightCache,
  ListPipelinesParams,
  ListGuardrailsParams,
  ListCachesParams,
} from "./types";
import {
  listPipelines,
  getPipeline,
  getPipelineBySlug,
  listPipelineVersions,
  getCurrentPipelineVersion,
  getPipelineSpec,
} from "./pipelines";
import { listLoraAdapters, getLoraAdapter } from "./lora-adapters";
import { listGuardrails, getGuardrail, listPipelineGuardrails } from "./guardrails";
import { listPromptTemplates, getPromptTemplate, listPipelinePromptTemplates } from "./prompts";
import { listPipelineSweepSpaces, getSweepSpace } from "./sweep-spaces";
import { listWeightCaches, getCacheStatus } from "./cache";

// =====================
// Generic Hook Types
// =====================

interface UseQueryResult<T> {
  data: T | null;
  error: ApiClientError | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
}

interface UseQueryOptions {
  enabled?: boolean;
}

// =====================
// Generic Query Hook
// =====================

function useQuery<T>(
  queryFn: () => Promise<T>,
  deps: unknown[],
  options: UseQueryOptions = {}
): UseQueryResult<T> {
  const { enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiClientError | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);

  const fetch = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await queryFn();
      setData(result);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err);
      } else {
        setError(new ApiClientError(
          err instanceof Error ? err.message : "Unknown error",
          0
        ));
      }
    } finally {
      setIsLoading(false);
    }
  }, [queryFn, enabled]);

  useEffect(() => {
    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled]);

  return { data, error, isLoading, refetch: fetch };
}

// =====================
// Pipeline Hooks
// =====================

export function usePipelines(
  workspaceId: string,
  params?: ListPipelinesParams,
  options?: UseQueryOptions
): UseQueryResult<Pipeline[]> {
  return useQuery(
    () => listPipelines(workspaceId, params),
    [workspaceId, params?.status, params?.task_type, params?.limit, params?.offset],
    options
  );
}

export function usePipeline(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<Pipeline> {
  return useQuery(
    () => getPipeline(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

export function usePipelineBySlug(
  workspaceId: string,
  slug: string,
  options?: UseQueryOptions
): UseQueryResult<Pipeline> {
  return useQuery(
    () => getPipelineBySlug(workspaceId, slug),
    [workspaceId, slug],
    { ...options, enabled: options?.enabled !== false && !!slug }
  );
}

export function usePipelineVersions(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<PipelineVersion[]> {
  return useQuery(
    () => listPipelineVersions(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

export function useCurrentPipelineVersion(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<PipelineVersion> {
  return useQuery(
    () => getCurrentPipelineVersion(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

export function usePipelineSpec(
  versionId: string,
  options?: UseQueryOptions
): UseQueryResult<PipelineSpec> {
  return useQuery(
    () => getPipelineSpec(versionId),
    [versionId],
    { ...options, enabled: options?.enabled !== false && !!versionId }
  );
}

// =====================
// LoRA Adapter Hooks
// =====================

export function useLoraAdapters(
  workspaceId: string,
  options?: UseQueryOptions
): UseQueryResult<LoraAdapter[]> {
  return useQuery(
    () => listLoraAdapters(workspaceId),
    [workspaceId],
    options
  );
}

export function useLoraAdapter(
  workspaceId: string,
  adapterId: string,
  options?: UseQueryOptions
): UseQueryResult<LoraAdapter> {
  return useQuery(
    () => getLoraAdapter(workspaceId, adapterId),
    [workspaceId, adapterId],
    { ...options, enabled: options?.enabled !== false && !!adapterId }
  );
}

// =====================
// Guardrail Hooks
// =====================

export function useGuardrails(
  workspaceId: string,
  params?: ListGuardrailsParams,
  options?: UseQueryOptions
): UseQueryResult<Guardrail[]> {
  return useQuery(
    () => listGuardrails(workspaceId, params),
    [workspaceId, params?.kind, params?.enabled],
    options
  );
}

export function useGuardrail(
  workspaceId: string,
  guardrailId: string,
  options?: UseQueryOptions
): UseQueryResult<Guardrail> {
  return useQuery(
    () => getGuardrail(workspaceId, guardrailId),
    [workspaceId, guardrailId],
    { ...options, enabled: options?.enabled !== false && !!guardrailId }
  );
}

export function usePipelineGuardrails(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<Guardrail[]> {
  return useQuery(
    () => listPipelineGuardrails(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

// =====================
// Prompt Template Hooks
// =====================

export function usePromptTemplates(
  workspaceId: string,
  options?: UseQueryOptions
): UseQueryResult<PromptTemplate[]> {
  return useQuery(
    () => listPromptTemplates(workspaceId),
    [workspaceId],
    options
  );
}

export function usePromptTemplate(
  workspaceId: string,
  templateId: string,
  options?: UseQueryOptions
): UseQueryResult<PromptTemplate> {
  return useQuery(
    () => getPromptTemplate(workspaceId, templateId),
    [workspaceId, templateId],
    { ...options, enabled: options?.enabled !== false && !!templateId }
  );
}

export function usePipelinePromptTemplates(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<PromptTemplate[]> {
  return useQuery(
    () => listPipelinePromptTemplates(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

// =====================
// Sweep Space Hooks
// =====================

export function useSweepSpaces(
  workspaceId: string,
  pipelineId: string,
  options?: UseQueryOptions
): UseQueryResult<SweepSpace[]> {
  return useQuery(
    () => listPipelineSweepSpaces(workspaceId, pipelineId),
    [workspaceId, pipelineId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId }
  );
}

export function useSweepSpace(
  spaceId: string,
  options?: UseQueryOptions
): UseQueryResult<SweepSpace> {
  return useQuery(
    () => getSweepSpace(spaceId),
    [spaceId],
    { ...options, enabled: options?.enabled !== false && !!spaceId }
  );
}

// =====================
// Weight Cache Hooks
// =====================

export function useWeightCaches(
  workspaceId: string,
  params?: ListCachesParams,
  options?: UseQueryOptions
): UseQueryResult<WeightCache[]> {
  return useQuery(
    () => listWeightCaches(workspaceId, params),
    [workspaceId, params?.status],
    options
  );
}

export function useCacheStatus(
  workspaceId: string,
  pipelineId: string,
  targetId: string,
  options?: UseQueryOptions
): UseQueryResult<{ status: string; size_bytes?: number }> {
  return useQuery(
    () => getCacheStatus(workspaceId, pipelineId, targetId),
    [workspaceId, pipelineId, targetId],
    { ...options, enabled: options?.enabled !== false && !!pipelineId && !!targetId }
  );
}

// =====================
// Mutation Hook
// =====================

interface UseMutationResult<TData, TVariables> {
  mutate: (variables: TVariables) => Promise<TData>;
  data: TData | null;
  error: ApiClientError | null;
  isLoading: boolean;
  reset: () => void;
}

export function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
): UseMutationResult<TData, TVariables> {
  const [data, setData] = useState<TData | null>(null);
  const [error, setError] = useState<ApiClientError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const mutate = useCallback(async (variables: TVariables): Promise<TData> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await mutationFn(variables);
      setData(result);
      return result;
    } catch (err) {
      const apiError = err instanceof ApiClientError
        ? err
        : new ApiClientError(
            err instanceof Error ? err.message : "Unknown error",
            0
          );
      setError(apiError);
      throw apiError;
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { mutate, data, error, isLoading, reset };
}
