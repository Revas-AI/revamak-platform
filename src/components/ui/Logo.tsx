interface LogoProps {
  className?: string;
  variant?: "default" | "light";
}

export function Logo({ className = "w-10 h-10", variant = "default" }: LogoProps) {
  const inkColor = variant === "light" ? "#EEECE6" : "#17171A";
  const emberColor = "#D2572B";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Four dots converging toward the ember dot on the right */}
      <circle cx="8" cy="6" r="5" fill={inkColor} />
      <circle cx="18" cy="20" r="5" fill={inkColor} />
      <circle cx="6" cy="34" r="5" fill={inkColor} />
      <circle cx="34" cy="20" r="5" fill={emberColor} />
    </svg>
  );
}
