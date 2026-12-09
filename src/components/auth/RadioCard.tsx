"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";

interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  title: string;
  description: string;
  selected?: boolean;
}

export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(
  ({ title, description, selected, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <label
        htmlFor={inputId}
        className={`
          block p-4 bg-card border rounded-md cursor-pointer transition-all
          ${selected ? "border-2 border-ember" : "border-line hover:border-muted"}
          ${className || ""}
        `}
      >
        <div className="flex items-start gap-3">
          <div className="relative shrink-0 mt-0.5">
            <input
              ref={ref}
              id={inputId}
              type="radio"
              className="peer sr-only"
              checked={selected}
              {...props}
            />
            <div
              className={`
                w-[18px] h-[18px] rounded-full border-2
                flex items-center justify-center
                peer-focus-visible:ring-2 peer-focus-visible:ring-ember peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper
                ${selected ? "border-ember" : "border-line"}
              `}
            >
              {selected && (
                <div className="w-2 h-2 rounded-full bg-ember" />
              )}
            </div>
          </div>
          <div className="flex-1">
            <p className="text-body-strong text-ink">{title}</p>
            <p className="text-body-small text-muted mt-0.5">{description}</p>
          </div>
        </div>
      </label>
    );
  }
);

RadioCard.displayName = "RadioCard";
