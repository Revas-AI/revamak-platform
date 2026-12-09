"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Field, Divider, ProviderButton, Checkbox, StrengthMeter } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import {
  signUp,
  checkUsername,
  startOAuth,
  AuthError,
  type AuthProvider,
} from "@/lib/auth-client";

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

export function SignUpClient() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<AuthProvider | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string;
  }>({ checking: false });

  const passwordScore = getPasswordScore(password);

  // Debounced username check
  const checkUsernameAvailability = useCallback(async (value: string) => {
    if (!value || value.length < 3) {
      setUsernameStatus({ checking: false });
      return;
    }

    setUsernameStatus({ checking: true });

    try {
      const result = await checkUsername(value);
      setUsernameStatus({
        checking: false,
        available: result.available,
        reason: result.reason,
      });
    } catch {
      setUsernameStatus({ checking: false });
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      checkUsernameAvailability(username);
    }, 300);
    return () => clearTimeout(timer);
  }, [username, checkUsernameAvailability]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      await signUp({
        displayName,
        username,
        email,
        password,
        acceptedTerms,
      });

      router.push(`/verify?email=${encodeURIComponent(email)}`);
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.reason === "SSO_ENFORCED") {
          router.push(`/sso?email=${encodeURIComponent(email)}`);
          return;
        }
        if (err.reason === "USERNAME_TAKEN") {
          setErrors({ username: errorCopy.USERNAME_TAKEN });
        } else if (err.reason === "EMAIL_TAKEN") {
          setErrors({ email: errorCopy.EMAIL_TAKEN });
        } else if (err.reason === "WEAK_PASSWORD") {
          setErrors({ password: errorCopy.WEAK_PASSWORD });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: AuthProvider) => {
    setOauthLoading(provider);
    try {
      const result = await startOAuth(provider, "sign_up");
      // Use window.location.href for external OAuth redirect
      window.location.href = result.redirectUrl;
    } catch {
      setOauthLoading(null);
    }
  };

  const getUsernameHint = () => {
    if (usernameStatus.checking) return "Checking...";
    if (usernameStatus.available === false) return usernameStatus.reason;
    if (usernameStatus.available === true) return "Available · used in specs and audit logs";
    return "Used in specs and audit logs";
  };

  const getUsernameHintClass = () => {
    if (usernameStatus.available === false || errors.username) return "text-ember-text";
    if (usernameStatus.available === true) return "text-healthy";
    return "text-muted";
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-heading-page text-ink">{authCopy.signUp.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.signUp.sub}</p>
      </div>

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

      {/* Email/Password form - commented out for now
      <Divider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="Full name"
          type="text"
          autoComplete="name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={loading}
          required
        />

        <div className="flex flex-col gap-1.5">
          <Field
            label="Username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))}
            error={errors.username}
            disabled={loading}
            required
          />
          {!errors.username && username && (
            <p className={`text-body-small ${getUsernameHintClass()}`}>
              {getUsernameHint()}
            </p>
          )}
        </div>

        <Field
          label="Work email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          disabled={loading}
          required
        />

        <div className="flex flex-col gap-2">
          <Field
            label="Password"
            isPassword
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint={authCopy.signUp.passwordHint}
            error={errors.password}
            disabled={loading}
            required
          />
          {password && <StrengthMeter score={passwordScore} />}
        </div>

        <Checkbox
          label={
            <span>
              I agree to the{" "}
              <a href="/terms" className="text-ember-text hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className="text-ember-text hover:underline">
                Privacy Policy
              </a>
            </span>
          }
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          error={!acceptedTerms && loading}
          required
        />

        <Button
          type="submit"
          variant="primary"
          icon={loading ? Loader2 : undefined}
          disabled={loading || !acceptedTerms}
          className={loading ? "[&_svg]:animate-spin" : ""}
        >
          Create account
        </Button>
      </form>
      */}

      {/* Footer */}
      <p className="text-body text-muted text-center">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-ember-text font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
