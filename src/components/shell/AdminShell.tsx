"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ChevronDown } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { adminNav } from "@/lib/mock";

interface AdminShellProps {
  children: React.ReactNode;
}

function AdminNav() {
  const pathname = usePathname();

  return (
    <ul className="space-y-0.5">
      {adminNav.map((item) => {
        const isActive = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-sm transition-colors ${
                isActive
                  ? "bg-night-panel text-on-night"
                  : "text-on-night-muted hover:bg-night-panel/50 hover:text-on-night"
              }`}
            >
              <Icon name={item.icon} size={18} />
              <span className="text-body">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function AdminNavFallback() {
  return (
    <ul className="space-y-0.5">
      {adminNav.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-sm transition-colors text-on-night-muted hover:bg-night-panel/50 hover:text-on-night"
          >
            <Icon name={item.icon} size={18} />
            <span className="text-body">{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Staff ribbon */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-ember z-50" />

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] bg-night border-r border-night-panel fixed inset-y-0 pt-1">
        {/* Header */}
        <div className="p-4 border-b border-night-panel">
          <div className="flex items-center gap-2">
            <span className="text-label-mono text-ember">STAFF</span>
            <span className="text-label-mono text-on-night-muted">Admin Console</span>
          </div>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="flex items-center h-9 px-3 bg-night-panel rounded-sm">
            <Search size={16} className="text-on-night-muted mr-2" />
            <input
              type="text"
              placeholder="Search workspaces..."
              className="flex-1 bg-transparent text-body text-on-night placeholder:text-on-night-muted outline-none"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 overflow-y-auto">
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-night-panel">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-night-panel flex items-center justify-center text-on-night-muted text-body-small">
              K
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body-small text-on-night truncate">kwame@revamak.com</p>
              <p className="text-label-mono text-on-night-muted">SUPPORT</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 md:ml-[260px] pt-1">
        {/* Staff banner */}
        <div className="bg-ember-tint border-b border-ember px-4 py-2">
          <p className="text-body-small text-ember-text text-center">
            Staff console · actions are audited
          </p>
        </div>

        {/* Page content */}
        <main className="p-4 md:p-6 xl:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
