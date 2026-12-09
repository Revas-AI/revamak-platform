"use client";

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string; badge?: number }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div className={`inline-flex bg-panel rounded-sm p-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`px-4 py-1.5 rounded-sm text-body-small font-medium transition-colors ${
            value === option.value
              ? "bg-card text-ink shadow-sm"
              : "text-muted hover:text-ink"
          }`}
          aria-pressed={value === option.value}
        >
          {option.label}
          {option.badge !== undefined && option.badge > 0 && (
            <span
              className={`ml-1.5 px-1.5 py-0.5 text-label-mono rounded-full ${
                value === option.value
                  ? "bg-ember text-white"
                  : "bg-ember text-white"
              }`}
            >
              {option.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
