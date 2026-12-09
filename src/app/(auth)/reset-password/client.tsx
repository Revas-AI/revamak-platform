"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Field, StrengthMeter } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import { resetPassword, AuthError } from "@/lib/auth-client";

// Simple password strength scoring (mimics zxcvbn 0-4)
function getPasswordScore(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

export function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const username = searchParams.get("username") || "your account";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenExpired, setTokenExpired] = useState(false);

  const passwordScore = getPasswordScore(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    setLoading(true);

    try {
      await resetPassword({ token, newPassword });
      router.push("/sign-in?reset=1");
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.reason === "TOKEN_EXPIRED") {
          setTokenExpired(true);
        } else if (err.reason === "WEAK_PASSWORD") {
          setError(errorCopy.WEAK_PASSWORD);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (tokenExpired) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-heading-page text-ink">Link expired</h1>
          <p className="text-body text-muted mt-2">{errorCopy.TOKEN_EXPIRED}</p>
        </div>
        <Link href="/forgot-password">
          <Button variant="primary">Request a new link</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-heading-page text-ink">{authCopy.reset.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.reset.sub(username)}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Field
            label="New password"
            isPassword
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={error || undefined}
            disabled={loading}
            required
          />
          {newPassword && <StrengthMeter score={passwordScore} />}
        </div>

        <Field
          label="Confirm password"
          isPassword
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={loading}
          required
        />

        <Button
          type="submit"
          variant="primary"
          icon={loading ? Loader2 : undefined}
          disabled={loading || passwordScore < 3}
          className={loading ? "[&_svg]:animate-spin" : ""}
        >
          Update password
        </Button>
      </form>
    </div>
  );
}
