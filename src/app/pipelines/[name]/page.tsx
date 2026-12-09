import { Suspense } from "react";
import { PipelinePageClient } from "./page-client";

// Allow blocking prerender for client hooks
export const instant = false;

export default function PipelinePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <PipelinePageClient />
    </Suspense>
  );
}
