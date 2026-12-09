"use client";

import { useEffect, useCallback } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  step?: { current: number; total: number };
  size?: "default" | "large";
}

export function Modal({ open, onClose, children, title, step, size = "default" }: ModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-night/45"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="absolute inset-0 flex items-start justify-center pt-[72px] px-4 overflow-y-auto">
        <div className={`relative w-full bg-card rounded-[20px] shadow-xl mb-8 ${
          size === "large" ? "max-w-[840px]" : "max-w-[680px]"
        }`}>
          {/* Header */}
          <div className="flex items-start justify-between p-6 pb-0">
            <div>
              {step && (
                <p className="text-label-mono text-ember-text mb-1">
                  STEP {step.current} OF {step.total}
                </p>
              )}
              {title && <h2 className="text-heading-page text-ink">{title}</h2>}
            </div>
            <button
              onClick={onClose}
              className="p-2 -m-2 text-muted hover:text-ink transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

interface ModalFooterProps {
  children?: React.ReactNode;
  onCancel?: () => void;
}

export function ModalFooter({ children, onCancel }: ModalFooterProps) {
  return (
    <div className="flex items-center justify-between pt-6 border-t border-line mt-6">
      {onCancel && (
        <button
          onClick={onCancel}
          className="text-body text-muted hover:text-ink transition-colors"
        >
          Cancel
        </button>
      )}
      <div className="flex items-center gap-3 ml-auto">{children}</div>
    </div>
  );
}

interface StepperProps {
  steps: number;
  current: number;
}

export function ModalStepper({ steps, current }: StepperProps) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {Array.from({ length: steps }).map((_, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < current;
        const isCurrent = stepNum === current;

        return (
          <div
            key={i}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-body-strong ${
              isCompleted
                ? "bg-ink text-on-night"
                : isCurrent
                ? "bg-ember text-white"
                : "bg-panel text-muted"
            }`}
          >
            {isCompleted ? "✓" : stepNum}
          </div>
        );
      })}
    </div>
  );
}
