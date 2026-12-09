"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import { Field, Divider, ProviderButton, Avatar } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy, errorCopy } from "@/lib/auth-copy";
import {
  acceptInviteWithPassword,
  startOAuth,
  setSession,
  AuthError,
  type AuthProvider,
} from "@/lib/auth-client";

export function InviteClient() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  // In a real app, this would come from the API based on the token
  const invite = authCopy.invite;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<AuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await acceptInviteWithPassword({
        token,
        name,
        username,
        password,
      });

      if (result.session) {
        setSession(result.session);
        router.push("/");
      }
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.reason === "TOKEN_EXPIRED") {
          setExpired(true);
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
      const result = await startOAuth(provider, "accept_invite", token);
      router.push(result.redirectUrl);
    } catch {
      setOauthLoading(null);
    }
  };

  if (expired) {
    return (
      <div className="flex flex-col gap-6 items-center text-center">
        <div className="w-16 h-16 rounded-full bg-ember-tint flex items-center justify-center">
          <AlertTriangle size={32} className="text-ember" />
        </div>
        <div>
          <h1 className="text-heading-page text-ink">Invite expired</h1>
          <p className="text-body text-muted mt-2">
            This invitation link has expired. Ask the workspace owner to send a new one.
          </p>
        </div>
        <Link href="/sign-in">
          <Button variant="secondary">Go to sign in</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Inviter info */}
      <div className="flex flex-col items-center text-center gap-4">
        <Avatar initials={invite.initials} />
        <div>
          <p className="text-body text-muted">
            <span className="text-ink font-semibold">{invite.inviter}</span> invited you to
          </p>
          <h1 className="text-heading-page text-ink mt-1">{invite.workspace}</h1>
          <p className="text-body-small text-muted mt-2">{invite.meta}</p>
        </div>
      </div>

      {/* OAuth providers */}
      <div className="flex flex-col gap-3">
        <ProviderButton
          provider="github"
          label="Accept with GitHub"
          onClick={() => handleOAuth("github")}
          loading={oauthLoading === "github"}
          disabled={!!oauthLoading || loading}
        />
        <ProviderButton
          provider="google"
          label="Accept with Google"
          onClick={() => handleOAuth("google")}
          loading={oauthLoading === "google"}
          disabled={!!oauthLoading || loading}
        />
        <ProviderButton
          provider="microsoft"
          label="Accept with Microsoft"
          onClick={() => handleOAuth("microsoft")}
          loading={oauthLoading === "microsoft"}
          disabled={!!oauthLoading || loading}
        />
      </div>

      <Divider label="or create a password" />

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label="Your name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
          required
        />

        <Field
          label="Username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={error === "USERNAME_TAKEN" ? errorCopy.USERNAME_TAKEN : undefined}
          disabled={loading}
          required
        />

        <Field
          label="Password"
          isPassword
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={authCopy.signUp.passwordHint}
          error={error === "WEAK_PASSWORD" ? errorCopy.WEAK_PASSWORD : undefined}
          disabled={loading}
          required
        />

        <Button
          type="submit"
          variant="ember"
          icon={loading ? Loader2 : ArrowRight}
          disabled={loading}
          className={loading ? "[&_svg]:animate-spin" : ""}
        >
          Accept invite
        </Button>
      </form>

      {/* Footer */}
      <p className="text-body-small text-muted text-center">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-ember-text font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
