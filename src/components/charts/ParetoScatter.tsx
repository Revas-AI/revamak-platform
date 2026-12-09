"use client";

import { useRef, useEffect, useState } from "react";

interface Point {
  x: number;
  y: number;
  kind: "ok" | "failed" | "winner";
  frontier?: boolean;
}

interface ParetoScatterProps {
  points: Point[];
  sloMs: number;
}

export function ParetoScatter({ points, sloMs }: ParetoScatterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(500);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const height = 280;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Scale: x = throughput (0-4.5 k tok/s), y = latency (inverted, lower is better displayed higher)
  const xMin = 0, xMax = 4.5;
  const yMin = 300, yMax = 700;

  const xScale = (v: number) => padding.left + ((v - xMin) / (xMax - xMin)) * chartWidth;
  const yScale = (v: number) => padding.top + ((v - yMin) / (yMax - yMin)) * chartHeight;

  // Frontier line
  const frontierPoints = points
    .filter((p) => p.frontier)
    .sort((a, b) => a.x - b.x);
  const frontierPath = frontierPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(p.x)} ${yScale(p.y)}`)
    .join(" ");

  return (
    <div ref={containerRef} className="w-full">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Grid lines */}
        {[400, 500, 600].map((v) => (
          <line
            key={v}
            x1={padding.left}
            y1={yScale(v)}
            x2={width - padding.right}
            y2={yScale(v)}
            stroke="var(--color-grid)"
            strokeWidth={1}
          />
        ))}

        {/* SLO dashed line */}
        <line
          x1={padding.left}
          y1={yScale(sloMs)}
          x2={width - padding.right}
          y2={yScale(sloMs)}
          stroke="var(--color-ember-text)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {/* Axes */}
        <line
          x1={padding.left}
          y1={height - padding.bottom}
          x2={width - padding.right}
          y2={height - padding.bottom}
          stroke="var(--color-axis)"
          strokeWidth={1}
        />
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={height - padding.bottom}
          stroke="var(--color-axis)"
          strokeWidth={1}
        />

        {/* Frontier line */}
        <path
          d={frontierPath}
          fill="none"
          stroke="var(--color-ember)"
          strokeWidth={2}
        />

        {/* Points */}
        {points.map((p, i) => {
          let fill = "var(--color-ink)";
          let r = 6;
          if (p.kind === "failed") fill = "var(--color-neutral-dot)";
          if (p.kind === "winner") {
            fill = "var(--color-ember)";
            r = 8;
          }

          return (
            <circle
              key={i}
              cx={xScale(p.x)}
              cy={yScale(p.y)}
              r={r}
              fill={fill}
            />
          );
        })}

        {/* X-axis labels */}
        {[1, 2, 3, 4].map((v) => (
          <text
            key={v}
            x={xScale(v)}
            y={height - 12}
            textAnchor="middle"
            className="text-[11px] fill-muted font-mono"
          >
            {v}k tok/s
          </text>
        ))}

        {/* Y-axis labels */}
        {[400, 500, 600].map((v) => (
          <text
            key={v}
            x={padding.left - 8}
            y={yScale(v)}
            textAnchor="end"
            dominantBaseline="middle"
            className="text-[11px] fill-muted font-mono"
          >
            {v}ms
          </text>
        ))}
      </svg>
    </div>
  );
}
