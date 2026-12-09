"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Field } from "@/components/auth";
import { Button, Badge } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import { discoverSso, startSso } from "@/lib/auth-client";

export function SsoClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const ssoEnforced = searchParams.get("enforced") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [ssoInfo, setSsoInfo] = useState<{
    found: boolean;
    organizationName?: string;
    protocol?: string;
    enforced?: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-discover on mount if email is provided
  useEffect(() => {
    if (initialEmail) {
      handleDiscover(initialEmail);
    }
  }, [initialEmail]);

  const handleDiscover = async (emailToCheck: string) => {
    if (!emailToCheck || !emailToCheck.includes("@")) return;

    setDiscovering(true);
    setError(null);

    try {
      const result = await discoverSso(emailToCheck);
      setSsoInfo(result);
      if (!result.found) {
        setError("SSO_NOT_FOUND");
      }
    } finally {
      setDiscovering(false);
    }
  };

  const handleBlur = () => {
    if (email && email.includes("@") && !ssoInfo) {
      handleDiscover(email);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ssoInfo?.found) {
      handleDiscover(email);
      return;
    }

    setLoading(true);

    try {
      const result = await startSso(email.split("@")[1]);
      // Use window.location.href for external SSO redirect
      window.location.href = result.redirectUrl;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-heading-page text-ink">{authCopy.sso.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.sso.sub}</p>
      </div>

      {/* SSO enforced banner */}
      {ssoEnforced && (
        <div className="p-3 bg-ember-tint border border-ember rounded-sm">
          <p className="text-body text-ember-text">{errorCopy.SSO_ENFORCED}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="Work email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setSsoInfo(null);
            setError(null);
          }}
          onBlur={handleBlur}
          error={error ? errorCopy[error] : undefined}
          disabled={loading}
          required
        />

        {/* SSO info panel */}
        {ssoInfo?.found && (
          <div className="p-4 bg-panel rounded-sm flex items-center justify-between">
            <div>
              <p className="text-body-strong text-ink">{ssoInfo.organizationName}</p>
              <p className="text-body-small text-muted">
                {ssoInfo.protocol?.toUpperCase()} · {ssoInfo.enforced ? "enforced for this domain" : "optional"}
              </p>
            </div>
            <Badge tone="healthy">SSO on</Badge>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          icon={loading || discovering ? Loader2 : undefined}
          disabled={loading || discovering || (ssoInfo !== null && !ssoInfo.found)}
          className={loading || discovering ? "[&_svg]:animate-spin" : ""}
        >
          {ssoInfo?.found ? "Continue to identity provider" : "Find SSO"}
        </Button>

        {/* Error link */}
        {error === "SSO_NOT_FOUND" && (
          <p className="text-body text-muted text-center">
            <Link href="/sign-in" className="text-ember-text hover:underline">
              Sign in with another method
            </Link>
          </p>
        )}

        <Link
          href="/sign-in"
          className="flex items-center gap-2 text-body text-muted hover:text-ink"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      </form>
    </div>
  );
}
