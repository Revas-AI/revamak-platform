"use client";

import { memo } from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Position } from "@xyflow/react";

export interface PipelineEdgeData extends Record<string, unknown> {
  label?: "pass" | "fail";
}

interface PipelineEdgeProps {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  data?: PipelineEdgeData;
}

function PipelineEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: PipelineEdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const isFail = data?.label === "fail";

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isFail ? "var(--color-ember)" : "white",
          strokeWidth: 1.5,
          strokeDasharray: isFail ? "5 5" : undefined,
        }}
      />

      {/* End dot */}
      <circle
        cx={targetX}
        cy={targetY - 4}
        r={4}
        fill={isFail ? "var(--color-ember)" : "white"}
      />

      {/* Label */}
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "none",
            }}
            className={`text-label-mono px-1.5 py-0.5 rounded bg-paper ${
              isFail ? "text-ember-text" : "text-muted"
            }`}
          >
            {data.label.toUpperCase()}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const PipelineEdge = memo(PipelineEdgeComponent);
