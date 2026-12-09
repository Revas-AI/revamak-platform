"use client";

import { Suspense } from "react";
import { Sidebar } from "./Sidebar";
import { Rail } from "./Rail";
import { TopBar } from "./TopBar";
import { PhoneHeader } from "./PhoneHeader";
import { TabBar } from "./TabBar";
import type { LucideIcon } from "lucide-react";

interface AppShellProps {
  section: string;
  title: string;
  action?: {
    label: string;
    icon?: LucideIcon;
    href?: string;
    onClick?: () => void;
  };
  children: React.ReactNode;
}

export function AppShell({ section, title, action, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <Suspense fallback={<div className="hidden xl:block w-60 bg-night h-screen" />}>
        <Sidebar />
      </Suspense>

      {/* Tablet rail */}
      <Suspense fallback={<div className="hidden md:block xl:hidden w-20 bg-night h-screen" />}>
        <Rail />
      </Suspense>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Phone header */}
        <PhoneHeader section={section} title={title} />

        {/* Desktop/Tablet top bar */}
        <div className="hidden md:block">
          <TopBar section={section} title={title} action={action} />
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 xl:p-8 pb-20 md:pb-6 xl:pb-8">
          {children}
        </main>
      </div>

      {/* Phone tab bar */}
      <Suspense fallback={<div className="md:hidden h-16" />}>
        <TabBar />
      </Suspense>
    </div>
  );
}
