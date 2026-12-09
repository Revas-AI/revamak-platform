"use client";

import { useState, useEffect } from "react";
import { Settings, X, Eye, EyeOff } from "lucide-react";

const STORAGE_KEY = "revamak_dev_show_empty";

export function useShowEmpty() {
  const [showEmpty, setShowEmpty] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "true") {
      setShowEmpty(true);
    }
  }, []);

  return showEmpty;
}

export function DevToolbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "true") {
      setShowEmpty(true);
    }
  }, []);

  const toggleEmpty = () => {
    const newValue = !showEmpty;
    setShowEmpty(newValue);
    localStorage.setItem(STORAGE_KEY, String(newValue));
    // Reload to apply the change
    window.location.reload();
  };

  // Only show in development
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 z-50 w-10 h-10 bg-night text-on-night rounded-full flex items-center justify-center shadow-lg hover:bg-night-panel transition-colors"
        aria-label="Developer tools"
      >
        {isOpen ? <X size={18} /> : <Settings size={18} />}
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 z-50 w-72 bg-card border border-line rounded-md shadow-xl overflow-hidden">
          <div className="bg-panel px-4 py-2 border-b border-line">
            <h3 className="text-label-mono text-muted">Developer Tools</h3>
          </div>

          <div className="p-4 space-y-4">
            {/* Empty state toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showEmpty ? (
                  <EyeOff size={16} className="text-muted" />
                ) : (
                  <Eye size={16} className="text-muted" />
                )}
                <span className="text-body text-ink">Show empty states</span>
              </div>
              <button
                onClick={toggleEmpty}
                className={`
                  relative w-11 h-6 rounded-full transition-colors
                  ${showEmpty ? "bg-ember" : "bg-line"}
                `}
              >
                <span
                  className={`
                    absolute top-1 w-4 h-4 bg-white rounded-full transition-transform
                    ${showEmpty ? "left-6" : "left-1"}
                  `}
                />
              </button>
            </div>

            <p className="text-body-small text-muted">
              Toggle to preview empty states across all dashboard pages. Page will reload when changed.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
