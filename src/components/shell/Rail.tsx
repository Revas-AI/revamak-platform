"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { nav } from "@/lib/mock";
import { Icon } from "@/components/ui/Icon";
import { Mark } from "./Mark";

type NavItem = { label: string; href: string; icon: string };

export function Rail() {
  const pathname = usePathname();

  const allItems: NavItem[] = nav.flatMap((group) => [...group.items]);

  return (
    <aside className="hidden md:flex xl:hidden flex-col w-[72px] bg-night h-screen sticky top-0 items-center py-4">
      {/* Mark */}
      <div className="mb-6">
        <Mark variant="light" className="w-8 h-8" />
      </div>

      {/* Nav items */}
      <nav className="flex-1 flex flex-col items-center gap-1 overflow-y-auto">
        {allItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`w-11 h-11 flex items-center justify-center rounded-sm transition-colors ${
                isActive
                  ? "bg-night-line text-ember"
                  : "text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
              }`}
            >
              <Icon name={item.icon} size={20} />
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="mt-4">
        <Link
          href="/settings"
          title="Settings"
          className={`w-11 h-11 flex items-center justify-center rounded-sm transition-colors ${
            pathname.startsWith("/settings")
              ? "bg-night-line text-ember"
              : "text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
          }`}
        >
          <Settings size={20} strokeWidth={1.75} />
        </Link>
      </div>
    </aside>
  );
}
