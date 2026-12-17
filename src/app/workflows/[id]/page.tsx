import { Suspense } from "react";
import WorkflowDetailPage from "./client";

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="animate-pulse text-muted">Loading workflow...</div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <WorkflowDetailPage />
    </Suspense>
  );
}
