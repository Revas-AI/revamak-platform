interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
}

export function SectionHeader({ title, subtitle, trailing }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className="text-heading-section text-ink">{title}</h3>
        {subtitle && <p className="text-body-small text-muted mt-0.5">{subtitle}</p>}
      </div>
      {trailing && <div className="flex-shrink-0">{trailing}</div>}
    </div>
  );
}
