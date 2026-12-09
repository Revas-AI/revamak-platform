"use client";

interface SegmentedControlProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

export function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div
      role="tablist"
      className="inline-flex bg-panel rounded-sm p-[3px]"
    >
      {options.map((option) => (
        <button
          key={option}
          role="tab"
          aria-selected={value === option}
          onClick={() => onChange(option)}
          className={`px-3.5 py-1.5 rounded-md text-body-small font-medium transition-colors ${
            value === option
              ? "bg-card text-body-strong text-ink shadow-sm"
              : "text-muted hover:text-ink"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
