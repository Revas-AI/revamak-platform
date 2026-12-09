"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { setSession } from "@/lib/auth-client";

export function OAuthCallbackClient() {
  const router = useRouter();
  const params = useParams();
  const provider = params.provider as string;

  useEffect(() => {
    // Simulate OAuth callback - in mock mode, just set session and redirect
    const timer = setTimeout(() => {
      setSession("mock_session_token");
      router.push("/");
    }, 600);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 size={32} className="animate-spin text-ember" />
        <p className="text-body text-muted">
          Signing in with {provider?.charAt(0).toUpperCase()}{provider?.slice(1)}...
        </p>
      </div>
    </div>
  );
}
