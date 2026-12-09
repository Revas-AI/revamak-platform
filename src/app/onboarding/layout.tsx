"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper">
      {/* Top bar */}
      <div className="h-16 border-b border-line flex items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="w-8 h-8" />
          <span className="text-wordmark text-ink">revamak</span>
        </Link>
        <button className="text-body text-ember-text hover:underline">
          Sign out
        </button>
      </div>

      {/* Content */}
      <div className="flex justify-center px-4 py-10">
        <div className="w-full max-w-[560px]">{children}</div>
      </div>
    </div>
  );
}
