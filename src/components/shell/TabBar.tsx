"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, SlidersHorizontal, Users, Activity, MoreHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const tabs: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: "/", icon: LayoutGrid },
  { label: "Sweeps", href: "/sweeps", icon: SlidersHorizontal },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Monitor", href: "/monitoring", icon: Activity },
  { label: "More", href: "/more", icon: MoreHorizontal },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-line px-2 pb-safe flex items-center justify-around z-50">
      {tabs.map((tab) => {
        const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        const Icon = tab.icon;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-2"
          >
            <Icon
              size={20}
              strokeWidth={1.75}
              className={isActive ? "text-ember" : "text-muted"}
            />
            <span
              className={`text-[11px] leading-tight ${
                isActive ? "text-ink font-semibold" : "text-muted"
              }`}
            >
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
