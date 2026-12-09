"use client";

import { BrandPanel, BrandBand, BrandLogo } from "@/components/auth";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop: split layout */}
      <div className="hidden xl:flex min-h-screen">
        {/* Left: Brand panel */}
        <div className="w-[600px] shrink-0">
          <BrandPanel />
        </div>
        {/* Right: Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>

      {/* Tablet: band + centered form */}
      <div className="hidden md:block xl:hidden">
        <BrandBand />
        <div className="flex justify-center p-10">
          <div className="w-full max-w-[480px]">{children}</div>
        </div>
      </div>

      {/* Phone: logo + full-width form */}
      <div className="block md:hidden">
        <BrandLogo />
        <div className="px-4 pb-8">{children}</div>
      </div>
    </div>
  );
}
