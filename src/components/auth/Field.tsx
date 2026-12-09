"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  rightLink?: { label: string; href: string };
  isPassword?: boolean;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, hint, error, rightLink, isPassword, className, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
    const hintId = `${inputId}-hint`;
    const hasError = !!error;

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={inputId} className="text-body-strong text-ink">
            {label}
          </label>
          {rightLink && (
            <a
              href={rightLink.href}
              className="text-body-small text-ember-text hover:underline"
            >
              {rightLink.label}
            </a>
          )}
        </div>

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isPassword && !showPassword ? "password" : props.type || "text"}
            className={`
              w-full h-11 px-3 bg-card border rounded-sm text-body text-ink
              placeholder:text-muted
              focus:outline-none focus:border-2 focus:border-ember focus:px-[11px]
              ${hasError ? "border-ember border-2 px-[11px]" : "border-line"}
              ${className || ""}
            `}
            aria-invalid={hasError}
            aria-describedby={hint || error ? hintId : undefined}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-body-strong text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>

        {(hint || error) && (
          <p
            id={hintId}
            className={`text-body-small ${hasError ? "text-ember-text" : "text-muted"}`}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Field.displayName = "Field";
