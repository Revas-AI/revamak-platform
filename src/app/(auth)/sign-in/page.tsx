import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { SignInClient } from "./client";

export const instant = false;

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>}>
      <SignInClient />
    </Suspense>
  );
}
