import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { SsoClient } from "./client";

export const instant = false;

export default function SsoPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>}>
      <SsoClient />
    </Suspense>
  );
}
