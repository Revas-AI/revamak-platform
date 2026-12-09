interface MarkProps {
  variant?: "dark" | "light";
  className?: string;
}

export function Mark({ variant = "dark", className = "" }: MarkProps) {
  const dotColor = variant === "dark" ? "#17171A" : "#EEECE6";
  const emberColor = "#D2572B";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Revamak mark"
    >
      {/* Converging dots: 5 dots arranged in a narrowing funnel, ending in one ember dot */}
      <circle cx="4" cy="6" r="2" fill={dotColor} />
      <circle cx="4" cy="18" r="2" fill={dotColor} />
      <circle cx="10" cy="9" r="2" fill={dotColor} />
      <circle cx="10" cy="15" r="2" fill={dotColor} />
      <circle cx="18" cy="12" r="3" fill={emberColor} />
    </svg>
  );
}
