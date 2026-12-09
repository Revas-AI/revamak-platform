"use client";

import { AlertTriangle, Info, XCircle, CheckCircle, X } from "lucide-react";

type BannerVariant = "info" | "warning" | "error" | "success";

interface BannerProps {
  children: React.ReactNode;
  variant?: BannerVariant;
  action?: {
    label: string;
    onClick: () => void;
  };
  onDismiss?: () => void;
  className?: string;
}

const variantStyles: Record<BannerVariant, { bg: string; border: string; text: string; icon: React.ElementType }> = {
  info: {
    bg: "bg-panel",
    border: "border-line",
    text: "text-ink",
    icon: Info,
  },
  warning: {
    bg: "bg-ember-tint",
    border: "border-ember",
    text: "text-ember-text",
    icon: AlertTriangle,
  },
  error: {
    bg: "bg-ember-tint",
    border: "border-ember",
    text: "text-ember-text",
    icon: XCircle,
  },
  success: {
    bg: "bg-healthy-tint",
    border: "border-healthy/20",
    text: "text-healthy",
    icon: CheckCircle,
  },
};

export function Banner({
  children,
  variant = "info",
  action,
  onDismiss,
  className = "",
}: BannerProps) {
  const styles = variantStyles[variant];
  const Icon = styles.icon;

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-sm border ${styles.bg} ${styles.border} ${className}`}
      role="alert"
    >
      <Icon size={20} className={`flex-shrink-0 ${styles.text}`} />
      <div className={`flex-1 text-body ${styles.text}`}>{children}</div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={`text-body-small font-semibold hover:underline ${styles.text}`}
        >
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded text-muted hover:text-ink transition-colors"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
