import { type LucideIcon } from "lucide-react";
import { forwardRef } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ember" | "secondary";
  size?: "default" | "small";
  icon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "default", icon: Icon, fullWidth, children, className = "", ...props }, ref) => {
    const baseStyles =
      "gap-2 rounded-sm text-body-strong inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-50 disabled:pointer-events-none";

    const sizeStyles = {
      default: "h-9 px-3.5",
      small: "h-7 px-2.5 text-body-small",
    };

    const variantStyles = {
      primary: "bg-ink text-on-night hover:bg-night-panel",
      ember: "bg-ember text-white hover:brightness-95",
      secondary: "bg-card text-ink border border-line hover:bg-panel",
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
        {...props}
      >
        {Icon && <Icon size={size === "small" ? 14 : 16} strokeWidth={1.75} />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
