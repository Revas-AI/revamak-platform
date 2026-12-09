interface MetricTileProps {
  label: string;
  value: string;
  compare?: string;
  hot?: boolean;
}

export function MetricTile({ label, value, compare, hot }: MetricTileProps) {
  return (
    <div className="bg-panel rounded-sm p-4 flex flex-col gap-1">
      <span className="text-label-mono text-muted">{label}</span>
      <span className={`text-number-medium ${hot ? "text-ember-text" : "text-ink"}`}>
        {value}
      </span>
      {compare && <span className="text-body-small text-muted">{compare}</span>}
    </div>
  );
}

interface MetricTileGridProps {
  metrics: MetricTileProps[];
}

export function MetricTileGrid({ metrics }: MetricTileGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map((metric) => (
        <MetricTile key={metric.label} {...metric} />
      ))}
    </div>
  );
}
