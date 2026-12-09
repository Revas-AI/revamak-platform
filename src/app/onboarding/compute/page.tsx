"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, Loader2, Copy, Check } from "lucide-react";
import { RadioCard, StepProgress } from "@/components/auth";
import { Button } from "@/components/ui";
import { authCopy } from "@/lib/auth-copy";

export default function OnboardingComputePage() {
  const router = useRouter();
  const [compute, setCompute] = useState("pool");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedOption = authCopy.onboarding.compute.find((c) => c.id === compute);

  const handleCopy = async () => {
    if (selectedOption?.command) {
      await navigator.clipboard.writeText(selectedOption.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Store selection
    sessionStorage.setItem("onboarding_compute", compute);

    router.push("/onboarding/team");
  };

  const handleSkip = () => {
    sessionStorage.setItem("onboarding_compute", "skipped");
    router.push("/onboarding/team");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header with step progress */}
      <div>
        <StepProgress currentStep={2} totalSteps={3} />
        <h1 className="text-heading-page text-ink mt-4">Connect compute</h1>
        <p className="text-body text-muted mt-2">
          Where should your sweeps and deployments run? You can add more targets later.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Compute options */}
        <div className="flex flex-col gap-3">
          {authCopy.onboarding.compute.map((c) => (
            <RadioCard
              key={c.id}
              name="compute"
              value={c.id}
              checked={compute === c.id}
              onChange={(e) => setCompute(e.target.value)}
              title={c.title}
              description={c.body}
            />
          ))}
        </div>

        {/* Agent install command for "own" */}
        {compute === "own" && selectedOption?.command && (
          <div className="bg-night rounded-[10px] p-4">
            <div className="flex items-start justify-between gap-4">
              <code className="text-code text-on-night break-all">{selectedOption.command}</code>
              <button
                type="button"
                onClick={handleCopy}
                className="text-on-night-muted hover:text-on-night transition-colors shrink-0"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4">
          <button
            type="button"
            onClick={handleSkip}
            className="text-body text-muted hover:text-ink"
          >
            Skip for now
          </button>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => router.push("/onboarding/workspace")}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="primary"
              icon={loading ? Loader2 : ArrowRight}
              disabled={loading}
              className={loading ? "[&_svg]:animate-spin" : ""}
            >
              Continue
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
