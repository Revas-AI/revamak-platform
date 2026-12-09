import { Suspense } from "react";
import { GuideDetailPageClient } from "./client";

export default function GuideDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <GuideDetailPageClient />
    </Suspense>
  );
}
