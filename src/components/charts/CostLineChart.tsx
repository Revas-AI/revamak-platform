"use client";

import { useRef, useEffect, useState } from "react";

interface CostLineChartProps {
  data: number[];
  promotions: number[];
  labels?: string[];
}

export function CostLineChart({ data, promotions, labels = ["Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16"] }: CostLineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(700);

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

  // Scale
  const minY = 0.2;
  const maxY = 1.0;
  const xScale = (i: number) => padding.left + (i / (data.length - 1)) * chartWidth;
  const yScale = (v: number) => padding.top + chartHeight - ((v - minY) / (maxY - minY)) * chartHeight;

  // Build stepped path
  let pathD = `M ${xScale(0)} ${yScale(data[0])}`;
  for (let i = 1; i < data.length; i++) {
    // Horizontal then vertical for stepped look
    pathD += ` H ${xScale(i)} V ${yScale(data[i])}`;
  }

  // Grid lines
  const gridYValues = [0.3, 0.6, 0.9];

  return (
    <div ref={containerRef} className="w-full">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        {/* Grid lines */}
        {gridYValues.map((v) => (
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

        {/* Baseline */}
        <line
          x1={padding.left}
          y1={yScale(minY)}
          x2={width - padding.right}
          y2={yScale(minY)}
          stroke="var(--color-axis)"
          strokeWidth={1}
        />

        {/* Y-axis labels */}
        {gridYValues.map((v) => (
          <text
            key={v}
            x={padding.left - 8}
            y={yScale(v)}
            textAnchor="end"
            dominantBaseline="middle"
            className="text-[11px] fill-muted font-mono"
          >
            ${v.toFixed(2)}
          </text>
        ))}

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

        {/* Line */}
        <path d={pathD} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />

        {/* Promotion dots (ember) */}
        {promotions.map((idx) => (
          <circle
            key={idx}
            cx={xScale(idx)}
            cy={yScale(data[idx])}
            r={7}
            fill="var(--color-ember)"
          />
        ))}

        {/* Latest point (ink) */}
        <circle
          cx={xScale(data.length - 1)}
          cy={yScale(data[data.length - 1])}
          r={5}
          fill="var(--color-ink)"
        />
      </svg>
    </div>
  );
}
