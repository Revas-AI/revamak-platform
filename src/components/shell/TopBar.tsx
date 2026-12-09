"use client";

import { useState } from "react";
import { Search, Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PendingActionsDrawer, PendingActionsBadge } from "@/components/PendingActionsDrawer";
import type { LucideIcon } from "lucide-react";

interface TopBarProps {
  section: string;
  title: string;
  action?: {
    label: string;
    icon?: LucideIcon;
    href?: string;
    onClick?: () => void;
  };
}

export function TopBar({ section, title, action }: TopBarProps) {
  const [showPendingActions, setShowPendingActions] = useState(false);

  return (
    <>
      <header className="h-16 bg-paper border-b border-line px-6 xl:px-8 flex items-center justify-between gap-4">
        {/* Left: Section + Title */}
        <div className="min-w-0">
          <span className="text-label-mono text-muted block">{section}</span>
          <h1 className="text-heading-page text-ink truncate">{title}</h1>
        </div>

        {/* Right: Search + Bell + Action */}
        <div className="flex items-center gap-3">
          {/* Search (desktop only) */}
          <div className="hidden xl:flex items-center w-[280px] h-9 px-3 bg-card border border-line rounded-sm">
            <Search size={16} className="text-muted mr-2 flex-shrink-0" strokeWidth={1.75} />
            <input
              type="text"
              placeholder="Search..."
              className="flex-1 bg-transparent text-body text-ink placeholder:text-muted outline-none"
            />
          </div>

          {/* Notification bell */}
          <button
            onClick={() => setShowPendingActions(true)}
            className="relative p-2 rounded-sm text-muted hover:text-ink hover:bg-panel transition-colors"
            aria-label="Pending actions"
          >
            <Bell size={20} strokeWidth={1.75} />
            <PendingActionsBadge />
          </button>

          {/* Action button */}
          {action && (
            <Button variant="primary" icon={action.icon} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </div>
      </header>

      <PendingActionsDrawer
        open={showPendingActions}
        onClose={() => setShowPendingActions(false)}
      />
    </>
  );
}
