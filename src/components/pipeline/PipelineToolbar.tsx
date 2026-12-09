"use client";

import { Badge, Button } from "@/components/ui";
import { SegmentedControl } from "./SegmentedControl";
import { Play } from "lucide-react";

type ViewMode = "Canvas" | "Split" | "Code";
type SyncStatus = "synced" | "unsaved" | "invalid";

interface PipelineToolbarProps {
  pipelineName: string;
  branch: string;
  base: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  syncStatus: SyncStatus;
  errorLine?: number;
  onValidate?: () => void;
  onOpenPR?: () => void;
}

export function PipelineToolbar({
  pipelineName,
  branch,
  base,
  viewMode,
  onViewModeChange,
  syncStatus,
  errorLine,
  onValidate,
  onOpenPR,
}: PipelineToolbarProps) {
  const getSyncBadge = () => {
    switch (syncStatus) {
      case "synced":
        return <Badge tone="healthy">In sync · revamak.yaml</Badge>;
      case "unsaved":
        return <Badge tone="promoted">1 unsaved change</Badge>;
      case "invalid":
        return <Badge tone="alert">Invalid · line {errorLine}</Badge>;
    }
  };

  return (
    <div className="h-14 bg-paper border-b border-line px-6 flex items-center justify-between gap-4">
      {/* Left side */}
      <div className="flex items-center gap-4">
        {/* View mode switch */}
        <SegmentedControl
          options={["Canvas", "Split", "Code"]}
          value={viewMode}
          onChange={(v) => onViewModeChange(v as ViewMode)}
        />

        {/* Sync status */}
        {getSyncBadge()}

        {/* Branch info */}
        <span className="text-label-mono text-muted">
          {base} ← {branch}
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={onValidate}>Validate</Button>
        <Button variant="primary" onClick={onOpenPR}>Open pull request</Button>
      </div>
    </div>
  );
}
