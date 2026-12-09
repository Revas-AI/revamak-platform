"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import {
  Box,
  SlidersHorizontal,
  ShieldCheck,
  Rocket,
  Bell,
  Activity,
  Cpu,
} from "lucide-react";
import { Badge } from "@/components/ui";

const iconMap: Record<string, React.ElementType> = {
  Model: Box,
  Profile: Cpu,
  Sweep: SlidersHorizontal,
  Gate: ShieldCheck,
  Deploy: Rocket,
  Notify: Bell,
  Monitor: Activity,
};

export interface PipelineNodeData extends Record<string, unknown> {
  type: string;
  title: string;
  meta: string;
  selected?: boolean;
  edited?: boolean;
}

interface PipelineNodeProps {
  data: PipelineNodeData;
}

function PipelineNodeComponent({ data }: PipelineNodeProps) {
  const Icon = iconMap[data.type] || Box;
  const isSelected = data.selected;

  return (
    <div
      className={`w-[230px] bg-card border rounded-md p-3.5 transition-all ${
        isSelected ? "border-ember border-2" : "border-line"
      }`}
    >
      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !bg-white !border-0"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2 !h-2 !bg-white !border-0"
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon
            size={16}
            strokeWidth={1.75}
            className={isSelected ? "text-ember" : "text-muted"}
          />
          <span
            className={`text-label-mono ${
              isSelected ? "text-ember-text" : "text-muted"
            }`}
          >
            {data.type.toUpperCase()}
          </span>
        </div>
        {data.edited && <Badge tone="promoted">Edited</Badge>}
      </div>

      {/* Content */}
      <p className="text-body-strong text-ink truncate">{data.title}</p>
      <p className="text-body-small text-muted truncate">{data.meta}</p>
    </div>
  );
}

export const PipelineNode = memo(PipelineNodeComponent);
