interface DividerProps {
  label?: string;
}

export function Divider({ label = "or" }: DividerProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 h-px bg-line" />
      <span className="text-body-small text-muted">{label}</span>
      <div className="flex-1 h-px bg-line" />
    </div>
  );
}
