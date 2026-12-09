import { type LucideIcon } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    icon?: LucideIcon;
    onClick?: () => void;
    href?: string;
  };
  secondaryAction?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {/* Icon */}
      <div className="w-16 h-16 rounded-full bg-panel flex items-center justify-center mb-6">
        <Icon size={32} strokeWidth={1.5} className="text-muted" />
      </div>

      {/* Content */}
      <h3 className="text-heading-section text-ink mb-2">{title}</h3>
      <p className="text-body text-muted max-w-md mb-6">{description}</p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {action && (
          <Button
            variant="ember"
            icon={action.icon}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <button
            onClick={secondaryAction.onClick}
            className="text-body text-ember-text hover:underline"
          >
            {secondaryAction.label}
          </button>
        )}
      </div>
    </div>
  );
}
