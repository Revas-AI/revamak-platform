"use client";

interface ConfigBarChartProps {
  data: { label: string; shortLabel: string; value: number; winner?: boolean; failed?: boolean }[];
  gateThreshold: number;
}

export function ConfigBarChart({ data, gateThreshold }: ConfigBarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value), gateThreshold);
  const height = 200;
  const barWidth = 40;
  const gap = 20;
  const padding = { top: 20, bottom: 40, left: 50, right: 20 };
  const chartWidth = data.length * (barWidth + gap) - gap + padding.left + padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const yScale = (v: number) => padding.top + chartHeight - (v / maxValue) * chartHeight;

  return (
    <div className="w-full overflow-x-auto">
      <svg width={chartWidth} height={height} className="min-w-full">
        {/* Grid lines */}
        {[0.3, 0.6, 0.9].map((pct) => (
          <line
            key={pct}
            x1={padding.left}
            y1={yScale(pct * maxValue)}
            x2={chartWidth - padding.right}
            y2={yScale(pct * maxValue)}
            stroke="var(--color-grid)"
            strokeWidth={1}
          />
        ))}

        {/* Baseline */}
        <line
          x1={padding.left}
          y1={yScale(0)}
          x2={chartWidth - padding.right}
          y2={yScale(0)}
          stroke="var(--color-axis)"
          strokeWidth={1}
        />

        {/* Gate threshold dashed line */}
        <line
          x1={padding.left}
          y1={yScale(gateThreshold)}
          x2={chartWidth - padding.right}
          y2={yScale(gateThreshold)}
          stroke="var(--color-ember-text)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {/* Bars */}
        {data.map((item, i) => {
          const x = padding.left + i * (barWidth + gap);
          const barHeight = (item.value / maxValue) * chartHeight;
          const y = yScale(item.value);

          let fill = "var(--color-ink)";
          if (item.winner) fill = "var(--color-ember)";
          if (item.failed) fill = "var(--color-neutral-dot)";

          return (
            <g key={item.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={fill}
                rx={4}
              />
              {/* Label */}
              <text
                x={x + barWidth / 2}
                y={height - 12}
                textAnchor="middle"
                className="text-[11px] fill-muted font-mono md:hidden"
              >
                {item.shortLabel}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - 12}
                textAnchor="middle"
                className="text-[11px] fill-muted font-mono hidden md:block"
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Y-axis labels */}
        {[0.3, 0.6, 0.9].map((pct) => (
          <text
            key={pct}
            x={padding.left - 8}
            y={yScale(pct * maxValue)}
            textAnchor="end"
            dominantBaseline="middle"
            className="text-[11px] fill-muted font-mono"
          >
            ${(pct * maxValue / 100).toFixed(2)}
          </text>
        ))}
      </svg>
    </div>
  );
}
