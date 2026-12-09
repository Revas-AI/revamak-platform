"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Field, RadioCard, StepProgress } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy } from "@/lib/auth-copy";

export default function OnboardingWorkspacePage() {
  const router = useRouter();
  const [workspaceName, setWorkspaceName] = useState("");
  const [mode, setMode] = useState("optimize");
  const [loading, setLoading] = useState(false);

  const workspaceUrl = workspaceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // In a real app, this would save to the API
    // Store in sessionStorage for the flow
    sessionStorage.setItem("onboarding_workspace", JSON.stringify({ name: workspaceName, mode }));

    router.push("/onboarding/compute");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header with step progress */}
      <div>
        <StepProgress currentStep={1} totalSteps={3} />
        <h1 className="text-heading-page text-ink mt-4">Create your workspace</h1>
        <p className="text-body text-muted mt-2">
          A workspace holds your pipelines, sweeps and team. You can create more later.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Workspace name */}
        <Field
          label="Workspace name"
          type="text"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          hint={workspaceUrl ? `revamak.app/${workspaceUrl}` : undefined}
          disabled={loading}
          required
        />

        {/* Mode selection */}
        <div className="flex flex-col gap-3">
          <span className="text-label-mono text-muted">How will you use Revamak?</span>
          {authCopy.onboarding.modes.map((m) => (
            <RadioCard
              key={m.id}
              name="mode"
              value={m.id}
              checked={mode === m.id}
              onChange={(e) => setMode(e.target.value)}
              title={m.title}
              description={m.body}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            icon={loading ? Loader2 : ArrowRight}
            disabled={loading || !workspaceName}
            className={loading ? "[&_svg]:animate-spin" : ""}
          >
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
