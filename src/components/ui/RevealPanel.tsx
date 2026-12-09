"use client";

import { useState, useCallback } from "react";
import { Copy, Check, AlertTriangle } from "lucide-react";
import { Button } from "./Button";

interface RevealPanelProps {
  value: string;
  title?: string;
  warning?: string;
  onDone: () => void;
  confirmClose?: boolean;
}

export function RevealPanel({
  value,
  title = "Copy your key now",
  warning = "You won't see this key again. Store it in your app's secret manager.",
  onDone,
  confirmClose = true,
}: RevealPanelProps) {
  const [copied, setCopied] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = useCallback(() => {
    if (confirmClose && !copied) {
      setShowConfirm(true);
    } else {
      onDone();
    }
  }, [confirmClose, copied, onDone]);

  if (showConfirm) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-ember-tint border border-ember rounded-sm">
          <AlertTriangle className="text-ember flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-body-strong text-ember-text">Close without copying?</p>
            <p className="text-body text-ink mt-1">
              You won't be able to see this key again after closing.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowConfirm(false)} fullWidth>
            Go back
          </Button>
          <Button variant="ember" onClick={onDone} fullWidth>
            Close anyway
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-body-strong text-ink">{title}</p>

      {/* Secret value */}
      <div className="relative group bg-night rounded-sm p-4">
        <code
          className="text-code text-on-night break-all block pr-10"
          aria-live="polite"
        >
          {value}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 rounded bg-night-panel text-on-night-muted hover:text-on-night transition-colors"
          aria-label={copied ? "Copied" : "Copy to clipboard"}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-3 p-3 bg-ember-tint border border-ember/20 rounded-sm">
        <AlertTriangle className="text-ember-text flex-shrink-0 mt-0.5" size={16} />
        <p className="text-body-small text-ember-text">{warning}</p>
      </div>

      {/* Done button */}
      <Button variant="primary" onClick={handleClose} fullWidth>
        Done
      </Button>
    </div>
  );
}
