interface PhoneHeaderProps {
  section: string;
  title: string;
}

export function PhoneHeader({ section, title }: PhoneHeaderProps) {
  return (
    <header className="md:hidden h-14 bg-paper border-b border-line px-4 flex items-center justify-between">
      <div>
        <span className="text-label-mono text-muted block text-[10px]">{section}</span>
        <h1 className="text-heading-section text-ink">{title}</h1>
      </div>
      {/* Avatar placeholder */}
      <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center">
        <span className="text-body-small text-muted font-semibold">AO</span>
      </div>
    </header>
  );
}
