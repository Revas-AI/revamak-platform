"use client";

import { useState, useEffect } from "react";
import { Loader2, AlertCircle, HardDrive, RefreshCw, Trash2, Zap } from "lucide-react";
import { Modal, ModalFooter, Button, Badge, Card, DataTable } from "@/components/ui";
import {
  listWeightCaches,
  getCacheStatus,
  warmCache,
  invalidateCache,
  formatCacheSize,
  getCacheStatusDisplay,
  getTimeSinceLastUsed,
  useMutation,
  type WeightCache,
} from "@/lib/api";

// =====================
// Types
// =====================

interface WeightCacheTableProps {
  workspaceId: string;
  pipelineId: string;
  caches: WeightCache[];
  isLoading: boolean;
  onWarm: (targetId: string) => void;
  onInvalidate: (targetId: string) => void;
  warmingTargets: Set<string>;
  invalidatingTargets: Set<string>;
}

interface WarmCacheModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  pipelineId: string;
  cache: WeightCache;
  onSuccess: () => void;
}

interface InvalidateCacheModalProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  pipelineId: string;
  cache: WeightCache;
  onSuccess: () => void;
}

interface CacheDetailModalProps {
  open: boolean;
  onClose: () => void;
  cache: WeightCache;
  onWarm: () => void;
  onInvalidate: () => void;
}

// =====================
// Weight Cache Table
// =====================

export function WeightCacheTable({
  workspaceId,
  pipelineId,
  caches,
  isLoading,
  onWarm,
  onInvalidate,
  warmingTargets,
  invalidatingTargets,
}: WeightCacheTableProps) {
  if (isLoading) {
    return (
      <div className="animate-pulse">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-4 px-4 py-4 border-b border-line">
            <div className="h-4 bg-panel rounded flex-1" />
            <div className="h-4 bg-panel rounded w-20" />
            <div className="h-4 bg-panel rounded w-24" />
            <div className="h-4 bg-panel rounded w-32" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <DataTable
      columns={[
        {
          key: "target_id",
          header: "Target",
          render: (item: WeightCache) => (
            <span className="text-body-strong text-ink">{item.target_id}</span>
          ),
        },
        {
          key: "status",
          header: "Status",
          className: "w-28",
          render: (item: WeightCache) => {
            const display = getCacheStatusDisplay(item.status);
            return <Badge tone={display.tone}>{display.label}</Badge>;
          },
        },
        {
          key: "size",
          header: "Size",
          className: "w-24",
          render: (item: WeightCache) =>
            item.size_bytes ? formatCacheSize(item.size_bytes) : "—",
        },
        {
          key: "last_used",
          header: "Last Used",
          className: "w-28",
          render: (item: WeightCache) => getTimeSinceLastUsed(item.last_used_at ?? null),
        },
        {
          key: "actions",
          header: "",
          className: "w-32",
          render: (item: WeightCache) => (
            <div className="flex gap-2">
              {item.status !== "cached" && item.status !== "downloading" && (
                <button
                  onClick={() => onWarm(item.target_id)}
                  disabled={warmingTargets.has(item.target_id)}
                  className="text-body-small text-ember-text hover:underline disabled:opacity-50"
                >
                  {warmingTargets.has(item.target_id) ? "Warming..." : "Warm"}
                </button>
              )}
              {item.status === "cached" && (
                <button
                  onClick={() => onInvalidate(item.target_id)}
                  disabled={invalidatingTargets.has(item.target_id)}
                  className="text-body-small text-muted hover:text-ember-text disabled:opacity-50"
                >
                  {invalidatingTargets.has(item.target_id) ? "..." : "Invalidate"}
                </button>
              )}
            </div>
          ),
        },
      ]}
      data={caches}
      keyField="id"
    />
  );
}

// =====================
// Warm Cache Modal
// =====================

export function WarmCacheModal({
  open,
  onClose,
  workspaceId,
  pipelineId,
  cache,
  onSuccess,
}: WarmCacheModalProps) {
  const [isWarming, setIsWarming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleWarm = async () => {
    setIsWarming(true);
    setError(null);

    try {
      await warmCache(workspaceId, pipelineId, cache.target_id);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to warm cache");
    } finally {
      setIsWarming(false);
    }
  };

  const display = getCacheStatusDisplay(cache.status);

  return (
    <Modal open={open} onClose={onClose} title="Warm cache">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Warm the cache for <strong>{cache.target_id}</strong>?
        </p>

        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Target</span>
              <span className="text-body text-ink">{cache.target_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Current Status</span>
              <Badge tone={display.tone}>{display.label}</Badge>
            </div>
            {cache.size_bytes > 0 && (
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Size</span>
                <span className="text-body text-ink">{formatCacheSize(cache.size_bytes)}</span>
              </div>
            )}
          </div>
        </Card>

        <p className="text-body-small text-muted">
          This will preload the model weights into the GPU cache for faster inference.
          The warming process may take a few minutes depending on model size.
        </p>

        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body text-ember-text">{error}</p>
          </div>
        )}
      </div>

      <ModalFooter onCancel={onClose}>
        <Button variant="primary" icon={Zap} onClick={handleWarm} disabled={isWarming}>
          {isWarming ? "Warming..." : "Warm cache"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Invalidate Cache Modal
// =====================

export function InvalidateCacheModal({
  open,
  onClose,
  workspaceId,
  pipelineId,
  cache,
  onSuccess,
}: InvalidateCacheModalProps) {
  const [isInvalidating, setIsInvalidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInvalidate = async () => {
    setIsInvalidating(true);
    setError(null);

    try {
      await invalidateCache(workspaceId, pipelineId, cache.target_id);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to invalidate cache");
    } finally {
      setIsInvalidating(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Invalidate cache">
      <div className="space-y-4">
        <p className="text-body text-ink">
          Invalidate the cache for <strong>{cache.target_id}</strong>?
        </p>

        <Card className="bg-panel">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Target</span>
              <span className="text-body text-ink">{cache.target_id}</span>
            </div>
            {cache.size_bytes && (
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Size</span>
                <span className="text-body text-ink">{formatCacheSize(cache.size_bytes)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Last Used</span>
              <span className="text-body text-ink">{getTimeSinceLastUsed(cache.last_used_at ?? null)}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-promoted-tint border-promoted/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-promoted-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-promoted-text">This will evict the cache</p>
              <p className="text-body-small text-promoted-text mt-1">
                The model weights will be removed from GPU memory. The next inference request
                will need to reload the weights, which may cause a brief delay.
              </p>
            </div>
          </div>
        </Card>

        {error && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-2">
            <AlertCircle size={16} className="text-ember-text mt-0.5 flex-shrink-0" />
            <p className="text-body text-ember-text">{error}</p>
          </div>
        )}
      </div>

      <ModalFooter onCancel={onClose}>
        <Button variant="ember" icon={Trash2} onClick={handleInvalidate} disabled={isInvalidating}>
          {isInvalidating ? "Invalidating..." : "Invalidate cache"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// =====================
// Cache Detail Modal
// =====================

export function CacheDetailModal({
  open,
  onClose,
  cache,
  onWarm,
  onInvalidate,
}: CacheDetailModalProps) {
  const display = getCacheStatusDisplay(cache.status);

  return (
    <Modal open={open} onClose={onClose} title="Cache details">
      <div className="space-y-5">
        {/* Status */}
        <div className="flex items-center gap-3">
          <Badge tone={display.tone}>{display.label}</Badge>
          <span className="text-body-small text-muted">{display.description}</span>
        </div>

        {/* Details */}
        <Card className="bg-panel">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Target ID</span>
              <code className="text-body text-ink">{cache.target_id}</code>
            </div>
            {cache.size_bytes > 0 && (
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Size</span>
                <span className="text-body text-ink">{formatCacheSize(cache.size_bytes)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Last Used</span>
              <span className="text-body text-ink">{getTimeSinceLastUsed(cache.last_used_at ?? null)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Model Hash</span>
              <code className="text-body text-ink text-xs">{cache.model_hash}</code>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Created</span>
              <span className="text-body text-ink">
                {new Date(cache.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <ModalFooter onCancel={onClose}>
        <div className="flex gap-2 w-full justify-between">
          {cache.status === "cached" && (
            <Button variant="secondary" icon={Trash2} onClick={onInvalidate}>
              Invalidate
            </Button>
          )}
          {cache.status !== "cached" && cache.status !== "downloading" && (
            <Button variant="primary" icon={Zap} onClick={onWarm}>
              Warm cache
            </Button>
          )}
          {cache.status === "downloading" && (
            <div className="flex items-center gap-2 text-muted">
              <Loader2 size={16} className="animate-spin" />
              <span className="text-body-small">Downloading...</span>
            </div>
          )}
        </div>
      </ModalFooter>
    </Modal>
  );
}
