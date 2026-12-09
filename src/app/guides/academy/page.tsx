import { Suspense } from "react";
import { AcademyPageClient } from "./client";

export const instant = false;

export default function AcademyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <AcademyPageClient />
    </Suspense>
  );
}
