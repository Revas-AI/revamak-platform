interface UsageBarProps {
  label: string;
  value: string;
  percentage: number;
  note?: string;
}

export function UsageBar({ label, value, percentage, note }: UsageBarProps) {
  const isHigh = percentage >= 80;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-body text-ink">{label}</span>
        <span className={`text-body-strong ${isHigh ? "text-ember-text" : "text-ink"}`}>
          {value}
        </span>
      </div>
      <div className="h-2 rounded-full bg-panel overflow-hidden">
        <div
          className={`h-full rounded-full ${isHigh ? "bg-ember" : "bg-ink"}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {note && <p className="text-body-small text-muted">{note}</p>}
    </div>
  );
}
