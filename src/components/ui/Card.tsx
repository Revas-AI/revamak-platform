interface CardProps {
  variant?: "default" | "night" | "alert";
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const variantStyles = {
  default: "bg-card border border-line",
  night: "bg-night border-night-line text-on-night",
  alert: "bg-ember-tint border border-ember",
};

export function Card({ variant = "default", children, className = "", onClick }: CardProps) {
  return (
    <div
      className={`rounded-md p-5 md:p-6 flex flex-col gap-4 ${variantStyles[variant]} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
