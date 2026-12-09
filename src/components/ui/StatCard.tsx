import type { Stat } from "@/lib/mock";

interface StatCardProps {
  stat: Stat;
  useShortLabel?: boolean;
}

export function StatCard({ stat, useShortLabel = false }: StatCardProps) {
  const label = useShortLabel && stat.short ? stat.short : stat.label;

  return (
    <div className="bg-panel rounded-sm p-3.5 md:p-4 flex flex-col gap-1">
      <span className="text-label-mono text-muted">{label}</span>
      <span className="text-number-medium md:text-number-large text-ink">{stat.value}</span>
      <span className="text-body-small text-muted">{stat.note}</span>
    </div>
  );
}

interface StatGridProps {
  stats: Stat[];
  useShortLabels?: boolean;
}

export function StatGrid({ stats, useShortLabels = false }: StatGridProps) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
      {stats.map((stat) => (
        <StatCard key={stat.label} stat={stat} useShortLabel={useShortLabels} />
      ))}
    </div>
  );
}
