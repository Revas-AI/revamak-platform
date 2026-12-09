"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { Field, Divider, ProviderButton } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import {
  signInWithPassword,
  startOAuth,
  setSession,
  AuthError,
  type AuthProvider,
} from "@/lib/auth-client";

export function SignInClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const resetSuccess = searchParams.get("reset") === "1";

  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<AuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signInWithPassword({ usernameOrEmail, password });

      if (result.mfaRequired) {
        router.push(`/sign-in/mfa?next=${encodeURIComponent(next)}`);
      } else if (result.session) {
        setSession(result.session);
        router.push(next);
      }
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.reason === "SSO_ENFORCED") {
          router.push(`/sso?email=${encodeURIComponent(usernameOrEmail)}`);
          return;
        }
        if (err.reason === "ACCOUNT_LOCKED") {
          setLocked(true);
        }
        setError(err.reason);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: AuthProvider) => {
    setOauthLoading(provider);
    try {
      const result = await startOAuth(provider, "sign_in");
      // Use window.location.href for external OAuth redirect
      window.location.href = result.redirectUrl;
    } catch {
      setOauthLoading(null);
    }
  };

  const hasFieldError = error === "UNAUTHENTICATED";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-heading-page text-ink">{authCopy.signIn.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.signIn.sub}</p>
      </div>

      {/* Success banner */}
      {resetSuccess && (
        <div className="p-3 bg-healthy-tint border border-healthy rounded-sm">
          <p className="text-body text-healthy">
            Password updated. Sign in with your new password.
          </p>
        </div>
      )}

      {/* Locked banner */}
      {locked && (
        <div className="p-3 bg-ember-tint border border-ember rounded-sm">
          <p className="text-body text-ember-text">{errorCopy.ACCOUNT_LOCKED}</p>
        </div>
      )}

      {/* OAuth providers - GitHub only */}
      <div className="flex flex-col gap-3">
        <ProviderButton
          provider="github"
          onClick={() => handleOAuth("github")}
          loading={oauthLoading === "github"}
          disabled={!!oauthLoading || loading}
        />
        {/* Google and Microsoft OAuth - commented out for now
        <ProviderButton
          provider="google"
          onClick={() => handleOAuth("google")}
          loading={oauthLoading === "google"}
          disabled={!!oauthLoading || loading}
        />
        <ProviderButton
          provider="microsoft"
          onClick={() => handleOAuth("microsoft")}
          loading={oauthLoading === "microsoft"}
          disabled={!!oauthLoading || loading}
        />
        */}
      </div>

      {/* SSO link - commented out for now
      <Link
        href="/sso"
        className="w-full h-9 px-3.5 flex items-center justify-center gap-2 bg-card text-ink border border-line rounded-sm text-body-strong hover:bg-panel"
      >
        Sign in with Enterprise SSO
      </Link>

      <Divider label={authCopy.signIn.divider} />
      */}

      {/* Username/Password form - commented out for now
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="Username or email"
          type="text"
          autoComplete="username"
          value={usernameOrEmail}
          onChange={(e) => setUsernameOrEmail(e.target.value)}
          error={hasFieldError ? " " : undefined}
          disabled={loading}
          required
        />

        <Field
          label="Password"
          isPassword
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={hasFieldError ? errorCopy.UNAUTHENTICATED : undefined}
          rightLink={{ label: "Forgot password?", href: "/forgot-password" }}
          disabled={loading}
          required
        />

        <Button
          type="submit"
          variant="primary"
          icon={loading ? Loader2 : ArrowRight}
          disabled={loading || locked}
          className={loading ? "[&_svg]:animate-spin" : ""}
        >
          Sign in
        </Button>
      </form>
      */}

      {/* Footer */}
      <p className="text-body text-muted text-center">
        {authCopy.signIn.footer[0]}{" "}
        <Link href="/sign-up" className="text-ember-text font-semibold hover:underline">
          {authCopy.signIn.footer[1]}
        </Link>
      </p>
    </div>
  );
}
