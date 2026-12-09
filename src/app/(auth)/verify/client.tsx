"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { CodeInput } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import { verifyEmail, resendVerification, setSession, AuthError } from "@/lib/auth-client";

export function VerifyClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    // Start with initial countdown
    setResendCountdown(42);
  }, []);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const handleCodeComplete = async (code: string) => {
    setError(null);
    setLoading(true);

    try {
      const result = await verifyEmail({ email, code });
      setSession(result.session);
      router.push("/onboarding/workspace");
    } catch (err) {
      if (err instanceof AuthError) {
        setError(err.reason);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCountdown > 0) return;

    try {
      const result = await resendVerification(email);
      setResendCountdown(result.retryAfterSeconds);
      setError(null);
    } catch {
      // Ignore errors
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-heading-page text-ink">{authCopy.verify.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.verify.sub(email)}</p>
      </div>

      {/* Code input */}
      <CodeInput
        onComplete={handleCodeComplete}
        error={!!error}
        disabled={loading}
      />

      {/* Error message */}
      {error && (
        <p className="text-body-small text-ember-text text-center">
          {errorCopy[error] || error}
        </p>
      )}

      {/* Submit button */}
      <Button
        type="button"
        variant="primary"
        icon={loading ? Loader2 : undefined}
        disabled={loading}
        className={loading ? "[&_svg]:animate-spin" : ""}
      >
        Verify email
      </Button>

      {/* Resend and go back links */}
      <div className="flex flex-col gap-2 text-center">
        <p className="text-body text-muted">
          Didn't get it?{" "}
          {resendCountdown > 0 ? (
            <span className="text-muted">
              Resend in {formatCountdown(resendCountdown)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-ember-text font-semibold hover:underline"
            >
              Resend
            </button>
          )}
        </p>
        <p className="text-body text-muted">
          Wrong address?{" "}
          <Link href="/sign-up" className="text-ember-text font-semibold hover:underline">
            Go back
          </Link>
        </p>
      </div>
    </div>
  );
}
