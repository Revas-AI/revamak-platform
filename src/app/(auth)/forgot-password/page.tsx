"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Field } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy } from "@/lib/auth-copy";
import { requestPasswordReset } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await requestPasswordReset(usernameOrEmail);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-heading-page text-ink">{authCopy.forgot.title}</h1>
        <p className="text-body text-muted mt-2">{authCopy.forgot.sub}</p>
      </div>

      {submitted ? (
        // Success message
        <div className="flex flex-col gap-6">
          <div className="p-4 bg-healthy-tint border border-healthy rounded-sm">
            <p className="text-body text-healthy">{authCopy.forgot.done}</p>
          </div>

          <Link
            href="/sign-in"
            className="flex items-center gap-2 text-body text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>
      ) : (
        // Form
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field
            label="Username or email"
            type="text"
            autoComplete="username"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            disabled={loading}
            required
          />

          <Button
            type="submit"
            variant="primary"
            icon={loading ? Loader2 : undefined}
            disabled={loading}
            className={loading ? "[&_svg]:animate-spin" : ""}
          >
            Send reset link
          </Button>

          <Link
            href="/sign-in"
            className="flex items-center gap-2 text-body text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </form>
      )}
    </div>
  );
}
