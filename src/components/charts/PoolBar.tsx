interface PoolSegment {
  name: string;
  share: number;
  color: string;
}

interface PoolBarProps {
  segments: PoolSegment[];
}

const colorMap: Record<string, string> = {
  ink: "bg-ink",
  ember: "bg-ember",
  muted: "bg-muted",
  "neutral-dot": "bg-neutral-dot",
  panel: "bg-panel",
};

export function PoolBar({ segments }: PoolBarProps) {
  return (
    <div className="space-y-3">
      {/* Bar */}
      <div className="h-5 rounded-full overflow-hidden flex">
        {segments.map((seg) => (
          <div
            key={seg.name}
            className={`${colorMap[seg.color] || "bg-ink"}`}
            style={{ width: `${seg.share}%` }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {segments.map((seg) => (
          <div key={seg.name} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${colorMap[seg.color] || "bg-ink"}`} />
            <span className="text-body-small text-muted">
              {seg.name} {seg.share}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
