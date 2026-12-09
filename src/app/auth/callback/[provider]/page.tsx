import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { OAuthCallbackClient } from "./client";

export const instant = false;

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-ember" />
      </div>
    }>
      <OAuthCallbackClient />
    </Suspense>
  );
}
