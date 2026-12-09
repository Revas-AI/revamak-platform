"use client";

import { useCallback, useMemo, useEffect, useState } from "react";
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  BackgroundVariant,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus, Minus, Maximize2 } from "lucide-react";
import { PipelineNode, type PipelineNodeData } from "./PipelineNode";
import { PipelineEdge, type PipelineEdgeData } from "./PipelineEdge";
import { Button } from "@/components/ui";
import type { PipelineNode as PipelineNodeType, PipelineEdge as PipelineEdgeType } from "@/lib/pipeline";

const nodeTypes: NodeTypes = {
  pipeline: PipelineNode as any,
};

const edgeTypes: EdgeTypes = {
  pipeline: PipelineEdge as any,
};

function ZoomControls() {
  const { zoomIn, zoomOut, fitView, getZoom } = useReactFlow();
  const [zoom, setZoom] = useState(100);

  const handleZoomIn = useCallback(() => {
    zoomIn();
    setTimeout(() => setZoom(Math.round(getZoom() * 100)), 50);
  }, [zoomIn, getZoom]);

  const handleZoomOut = useCallback(() => {
    zoomOut();
    setTimeout(() => setZoom(Math.round(getZoom() * 100)), 50);
  }, [zoomOut, getZoom]);

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.2 });
    setTimeout(() => setZoom(Math.round(getZoom() * 100)), 50);
  }, [fitView, getZoom]);

  // Update zoom on initial render
  useEffect(() => {
    const timer = setTimeout(() => setZoom(Math.round(getZoom() * 100)), 100);
    return () => clearTimeout(timer);
  }, [getZoom]);

  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-card border border-line rounded-sm p-1">
      <button
        onClick={handleZoomOut}
        className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink"
      >
        <Minus size={16} />
      </button>
      <span className="text-body-small text-muted px-2 min-w-[48px] text-center">
        {zoom}%
      </span>
      <button
        onClick={handleZoomIn}
        className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink"
      >
        <Plus size={16} />
      </button>
      <div className="w-px h-4 bg-line mx-1" />
      <button
        onClick={handleFitView}
        className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink"
      >
        <Maximize2 size={16} />
      </button>
    </div>
  );
}

interface PipelineCanvasProps {
  pipelineNodes: PipelineNodeType[];
  pipelineEdges: PipelineEdgeType[];
  layout: Record<string, [number, number]>;
  selectedNode: string | null;
  onNodeSelect: (nodeId: string | null) => void;
  dimmed?: boolean;
}

function PipelineCanvasInner({
  pipelineNodes,
  pipelineEdges,
  layout,
  selectedNode,
  onNodeSelect,
  dimmed,
}: PipelineCanvasProps) {
  // Convert pipeline nodes to React Flow nodes
  const initialNodes: Node<PipelineNodeData>[] = useMemo(
    () =>
      pipelineNodes.map((node) => ({
        id: node.id,
        type: "pipeline",
        position: { x: layout[node.id]?.[0] ?? 0, y: layout[node.id]?.[1] ?? 0 },
        data: {
          type: node.type,
          title: node.title,
          meta: node.meta,
          selected: node.id === selectedNode,
        },
      })),
    [pipelineNodes, layout, selectedNode]
  );

  // Convert pipeline edges to React Flow edges
  const initialEdges: Edge<PipelineEdgeData>[] = useMemo(
    () =>
      pipelineEdges.map((edge, idx) => ({
        id: `${edge.from}-${edge.to}-${idx}`,
        source: edge.from,
        target: edge.to,
        type: "pipeline",
        data: { label: edge.label as "pass" | "fail" | undefined },
      })),
    [pipelineEdges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when selection changes
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          selected: node.id === selectedNode,
        },
      }))
    );
  }, [selectedNode, setNodes]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeSelect(node.id);
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  return (
    <div
      className={`relative w-full h-full bg-paper border border-line rounded-xl overflow-hidden ${
        dimmed ? "opacity-50" : ""
      }`}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
        className="bg-paper"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.2}
          color="var(--color-line)"
        />
      </ReactFlow>

      {/* Zoom controls - positioned outside ReactFlow but inside Provider */}
      <ZoomControls />

      {/* Add step button */}
      <div className="absolute top-4 right-4">
        <Button variant="secondary" icon={Plus}>
          Add step
        </Button>
      </div>
    </div>
  );
}

export function PipelineCanvas(props: PipelineCanvasProps) {
  return (
    <ReactFlowProvider>
      <PipelineCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
