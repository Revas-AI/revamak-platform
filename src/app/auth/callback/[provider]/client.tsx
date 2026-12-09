"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { setSession } from "@/lib/auth-client";

export function OAuthCallbackClient() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const provider = params.provider as string;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for error from OAuth flow
    const errorParam = searchParams.get("error");
    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      return;
    }

    // Get the token from URL params (set by backend redirect)
    const token = searchParams.get("token");
    if (token) {
      // Store the session token and redirect to home
      setSession(token);
      router.push("/");
      return;
    }

    // If no token and no error, something went wrong
    setError("No authentication token received. Please try again.");
  }, [router, searchParams]);

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-md text-center">
          <AlertCircle size={32} className="text-red-500" />
          <p className="text-body text-muted">{error}</p>
          <button
            onClick={() => router.push("/auth/sign-in")}
            className="text-ember hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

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
