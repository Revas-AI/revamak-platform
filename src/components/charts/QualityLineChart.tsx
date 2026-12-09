"use client";

import { useRef, useEffect, useState } from "react";

interface QualityLineChartProps {
  data: number[];
  gateThreshold: number;
  labels?: string[];
}

export function QualityLineChart({
  data,
  gateThreshold,
  labels = ["00:00", "06:00", "12:00", "18:00", "Now"]
}: QualityLineChartProps) {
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

  const height = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const minY = 93;
  const maxY = 98;

  const xScale = (i: number) => padding.left + (i / (data.length - 1)) * chartWidth;
  const yScale = (v: number) => padding.top + chartHeight - ((v - minY) / (maxY - minY)) * chartHeight;

  // Build line path
  const pathD = data
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xScale(i)} ${yScale(v)}`)
    .join(" ");

  // Find first point below gate and last point
  const firstBelowIdx = data.findIndex((v) => v < gateThreshold);
  const lastIdx = data.length - 1;

  return (
    <div ref={containerRef} className="w-full">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Grid lines */}
        {[94, 95, 96, 97].map((v) => (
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

        {/* Gate threshold dashed line */}
        <line
          x1={padding.left}
          y1={yScale(gateThreshold)}
          x2={width - padding.right}
          y2={yScale(gateThreshold)}
          stroke="var(--color-ember-text)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {/* Line */}
        <path d={pathD} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />

        {/* First below gate dot */}
        {firstBelowIdx >= 0 && (
          <circle
            cx={xScale(firstBelowIdx)}
            cy={yScale(data[firstBelowIdx])}
            r={6}
            fill="var(--color-ember)"
          />
        )}

        {/* Latest point dot */}
        <circle
          cx={xScale(lastIdx)}
          cy={yScale(data[lastIdx])}
          r={6}
          fill="var(--color-ember)"
        />

        {/* X-axis labels */}
        {labels.map((label, i) => {
          const x = padding.left + (i / (labels.length - 1)) * chartWidth;
          return (
            <text
              key={label}
              x={x}
              y={height - 8}
              textAnchor="middle"
              className="text-[11px] fill-muted font-mono"
            >
              {label}
            </text>
          );
        })}

        {/* Y-axis labels */}
        {[94, 95, 96, 97].map((v) => (
          <text
            key={v}
            x={padding.left - 8}
            y={yScale(v)}
            textAnchor="end"
            dominantBaseline="middle"
            className="text-[11px] fill-muted font-mono"
          >
            {v}%
          </text>
        ))}
      </svg>
    </div>
  );
}
