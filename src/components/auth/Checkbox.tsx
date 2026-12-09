"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { Check } from "lucide-react";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string | React.ReactNode;
  error?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || `checkbox-${Math.random().toString(36).slice(2)}`;

    return (
      <label
        htmlFor={inputId}
        className={`flex items-start gap-3 cursor-pointer ${className || ""}`}
      >
        <div className="relative shrink-0 mt-0.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className="peer sr-only"
            {...props}
          />
          <div
            className={`
              w-[18px] h-[18px] rounded border
              flex items-center justify-center
              peer-checked:bg-ink peer-checked:border-ink
              peer-focus-visible:ring-2 peer-focus-visible:ring-ember peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper
              ${error ? "border-ember" : "border-line bg-card"}
            `}
          >
            <Check
              size={12}
              strokeWidth={3}
              className="text-on-night opacity-0 peer-checked:opacity-100"
            />
          </div>
        </div>
        <span className={`text-body ${error ? "text-ember-text" : "text-ink"}`}>
          {label}
        </span>
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
