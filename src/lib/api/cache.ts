// Weight Cache API functions

import { api } from "./client";
import type {
  WeightCache,
  CacheStatusResponse,
  WarmCacheRequest,
  ListCachesParams,
} from "./types";

// =====================
// Weight Cache Status
// =====================

export async function getCacheStatus(
  workspaceId: string,
  pipelineId: string,
  targetId: string
): Promise<CacheStatusResponse> {
  return api.get<CacheStatusResponse>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/cache-status`,
    { target_id: targetId }
  );
}

// =====================
// Weight Cache List
// =====================

export async function listWeightCaches(
  workspaceId: string,
  params?: ListCachesParams
): Promise<WeightCache[]> {
  return api.get<WeightCache[]>(
    `/api/v1/workspaces/${workspaceId}/weight-caches`,
    params
  );
}

// =====================
// Cache Operations
// =====================

export async function warmCache(
  workspaceId: string,
  pipelineId: string,
  targetId: string
): Promise<void> {
  return api.post<void>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/cache/warm`,
    { target_id: targetId } as WarmCacheRequest
  );
}

export async function invalidateCache(
  workspaceId: string,
  pipelineId: string,
  targetId?: string
): Promise<void> {
  return api.post<void>(
    `/api/v1/workspaces/${workspaceId}/pipelines/${pipelineId}/cache/invalidate`,
    targetId ? { target_id: targetId } : undefined
  );
}

// =====================
// Helper: Format cache size
// =====================

export function formatCacheSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

// =====================
// Helper: Cache status display
// =====================

export interface CacheStatusDisplay {
  label: string;
  tone: "healthy" | "alert" | "neutral" | "promoted";
  description: string;
}

export function getCacheStatusDisplay(status: string): CacheStatusDisplay {
  switch (status) {
    case "cached":
      return {
        label: "Cached",
        tone: "healthy",
        description: "Model weights are loaded and ready for inference",
      };
    case "downloading":
      return {
        label: "Downloading",
        tone: "promoted",
        description: "Model weights are being downloaded to cache",
      };
    case "pending":
      return {
        label: "Pending",
        tone: "neutral",
        description: "Cache warming has been requested",
      };
    case "evicted":
      return {
        label: "Evicted",
        tone: "alert",
        description: "Model weights have been removed from cache",
      };
    default:
      return {
        label: "Unknown",
        tone: "neutral",
        description: "Cache status is unknown",
      };
  }
}

// =====================
// Helper: Time since last used
// =====================

export function getTimeSinceLastUsed(lastUsedAt: string | null): string {
  if (!lastUsedAt) {
    return "Never used";
  }

  const lastUsed = new Date(lastUsedAt);
  const now = new Date();
  const diffMs = now.getTime() - lastUsed.getTime();

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  if (hours < 24) {
    return `${hours}h ago`;
  }
  return `${days}d ago`;
}
