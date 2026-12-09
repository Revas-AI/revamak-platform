"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, X } from "lucide-react";
import { Field, StepProgress } from "@/components/auth";
import { Button, Badge } from "@/components/ui";
import { authCopy } from "@/lib/auth-copy";

type Invite = {
  email: string;
  role: string;
};

export default function OnboardingTeamPage() {
  const router = useRouter();
  const [invites, setInvites] = useState<Invite[]>([{ email: "", role: "Engineer" }]);
  const [loading, setLoading] = useState(false);

  const addInvite = () => {
    setInvites([...invites, { email: "", role: "Engineer" }]);
  };

  const removeInvite = (index: number) => {
    setInvites(invites.filter((_, i) => i !== index));
  };

  const updateInvite = (index: number, field: keyof Invite, value: string) => {
    setInvites(
      invites.map((invite, i) =>
        i === index ? { ...invite, [field]: value } : invite
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // In a real app, this would create the workspace and send invites
    const validInvites = invites.filter((i) => i.email.trim());
    console.log("Creating workspace with invites:", validInvites);

    // Clear onboarding data
    sessionStorage.removeItem("onboarding_workspace");
    sessionStorage.removeItem("onboarding_compute");

    // Redirect to the app
    router.push("/");
  };

  const handleSkip = () => {
    sessionStorage.removeItem("onboarding_workspace");
    sessionStorage.removeItem("onboarding_compute");
    router.push("/");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header with step progress */}
      <div>
        <StepProgress currentStep={3} totalSteps={3} />
        <h1 className="text-heading-page text-ink mt-4">Invite your team</h1>
        <p className="text-body text-muted mt-2">
          Add engineers, admins or viewers. They'll get an email with a link to join.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Invite rows */}
        <div className="flex flex-col gap-4">
          {invites.map((invite, index) => (
            <div key={index} className="flex gap-3 items-start">
              <div className="flex-1">
                <Field
                  label={index === 0 ? "Email" : ""}
                  type="email"
                  placeholder="teammate@company.com"
                  value={invite.email}
                  onChange={(e) => updateInvite(index, "email", e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="w-32">
                {index === 0 && (
                  <span className="text-label-mono text-muted block mb-2">Role</span>
                )}
                <select
                  value={invite.role}
                  onChange={(e) => updateInvite(index, "role", e.target.value)}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  disabled={loading}
                >
                  {authCopy.onboarding.roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              {invites.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeInvite(index)}
                  className={`text-muted hover:text-ink ${index === 0 ? "mt-8" : "mt-2"}`}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add another */}
        <button
          type="button"
          onClick={addInvite}
          className="flex items-center gap-2 text-body text-ember-text hover:underline self-start"
        >
          <Plus size={16} />
          Add another
        </button>

        {/* Role hints */}
        <div className="p-4 bg-panel rounded-sm">
          <p className="text-label-mono text-muted mb-3">Roles</p>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="neutral">Engineer</Badge>
              <span className="text-body-small text-muted">
                Run sweeps and benchmarks, promote within gates
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">Admin</Badge>
              <span className="text-body-small text-muted">
                Manage members, SSO, compute and API keys
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">Viewer</Badge>
              <span className="text-body-small text-muted">
                Read-only access to results and dashboards
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4">
          <button
            type="button"
            onClick={handleSkip}
            className="text-body text-muted hover:text-ink"
          >
            Skip
          </button>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => router.push("/onboarding/compute")}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="ember"
              icon={loading ? Loader2 : undefined}
              disabled={loading}
              className={loading ? "[&_svg]:animate-spin" : ""}
            >
              Finish setup
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
