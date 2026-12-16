"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Settings, LogOut } from "lucide-react";
import { nav } from "@/lib/mock";
import { Icon } from "@/components/ui/Icon";
import { Mark } from "./Mark";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { clearSession } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    clearSession();
    router.push("/sign-in");
  };

  return (
    <aside className="hidden xl:flex flex-col w-60 bg-night h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5">
        <div className="flex items-center gap-2">
          <Mark variant="light" className="w-6 h-6" />
          <span className="text-wordmark text-on-night">revamak</span>
        </div>
      </div>

      {/* Workspace switcher */}
      <WorkspaceSwitcher />

      {/* Nav groups */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-dark">
        {nav.map((group) => (
          <div key={group.group} className="mb-6">
            <span className="text-label-mono text-on-night-muted px-3 mb-2 block">
              {group.group}
            </span>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 h-9 px-3 rounded-sm transition-colors ${
                        isActive
                          ? "bg-night-line text-on-night"
                          : "text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
                      }`}
                    >
                      <Icon
                        name={item.icon}
                        size={18}
                        className={isActive ? "text-ember" : ""}
                      />
                      <span className="text-body">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Theme toggle and bottom actions */}
      <div className="px-3 pb-5 space-y-3">
        <div className="px-3">
          <span className="text-label-mono text-on-night-muted block mb-2">Theme</span>
          <ThemeToggle />
        </div>
        <div className="space-y-1">
          <Link
            href="/settings"
            className={`flex items-center gap-3 h-9 px-3 rounded-sm transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-night-line text-on-night"
                : "text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
            }`}
          >
            <Settings
              size={18}
              strokeWidth={1.75}
              className={pathname.startsWith("/settings") ? "text-ember" : ""}
            />
            <span className="text-body">Settings</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 h-9 px-3 rounded-sm transition-colors text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
          >
            <LogOut size={18} strokeWidth={1.75} />
            <span className="text-body">Sign out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
