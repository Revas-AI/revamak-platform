"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Shield, Check, Info } from "lucide-react";
import { Logo, Button, Badge, Card } from "@/components/ui";
import { oauthConsent, oauthConsentUnverified, oauthConsentRedirect, type ConsentWorkspace, type Scope } from "@/lib/mock";

export function OAuthConsentClient() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("request");

  // For demo, use the verified consent by default
  const [useUnverified, setUseUnverified] = useState(false);
  const consent = useUnverified ? oauthConsentUnverified : oauthConsent;

  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(
    consent.workspaces.find(w => w.assistantsEnabled)?.workspaceId || null
  );
  const [selectedScope, setSelectedScope] = useState<Scope>("read");
  const [isLoading, setIsLoading] = useState(false);

  // Check if request is valid (in real app, this would be a server check)
  const isExpired = !requestId;

  if (isExpired) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-16 h-16 rounded-full bg-panel flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-muted" />
          </div>
          <h1 className="text-heading-section text-ink mb-2">Link expired</h1>
          <p className="text-body text-muted">
            This sign-in link has expired. Go back to your assistant and connect again.
          </p>
        </Card>
      </div>
    );
  }

  const selectedWorkspaceData = consent.workspaces.find(w => w.workspaceId === selectedWorkspace);
  const canPropose = selectedWorkspaceData?.canPropose ?? false;

  const handleAllow = () => {
    setIsLoading(true);
    // Simulate redirect
    setTimeout(() => {
      window.location.href = oauthConsentRedirect;
    }, 1000);
  };

  const handleCancel = () => {
    // Go back or close
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo className="w-10 h-10" />
        </div>

        <Card className="p-6 space-y-6">
          {/* Heading */}
          <div className="text-center">
            <h1 className="text-heading-section text-ink">
              <strong>{consent.clientName}</strong> wants to use Revamak
            </h1>
          </div>

          {/* Client verification status */}
          {consent.verifiedClient ? (
            <div className="flex items-center gap-2 justify-center">
              <Badge tone="healthy">Verified</Badge>
              <span className="text-body-small text-muted">
                Will return you to <code className="text-code">{consent.redirectHost}</code>
              </span>
            </div>
          ) : (
            <div className="p-3 bg-ember-tint border border-ember rounded-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-body-strong text-ember-text">Unverified app</p>
                  <p className="text-body-small text-ink mt-1">
                    Revamak hasn't verified this app. Only continue if you added it yourself.
                  </p>
                  <p className="text-code text-muted mt-2">{consent.redirectHost}</p>
                </div>
              </div>
            </div>
          )}

          {/* Signed in as */}
          <div className="flex items-center gap-3 p-3 bg-panel rounded-sm">
            <div className="w-10 h-10 rounded-full bg-ink flex items-center justify-center">
              <span className="text-on-night font-medium">A</span>
            </div>
            <div className="flex-1">
              <p className="text-body-strong text-ink">Ama Owusu</p>
              <p className="text-body-small text-muted">ama@northwind.ai</p>
            </div>
            <button className="text-body-small text-ember-text hover:underline">
              Not you?
            </button>
          </div>

          {/* Workspace selection */}
          <div>
            <label className="text-label-mono text-muted block mb-2">WORKSPACE</label>
            <div className="space-y-2">
              {consent.workspaces.map(workspace => {
                const isDisabled = !workspace.assistantsEnabled;
                return (
                  <button
                    key={workspace.workspaceId}
                    onClick={() => !isDisabled && setSelectedWorkspace(workspace.workspaceId)}
                    disabled={isDisabled}
                    className={`w-full p-3 rounded-sm border text-left transition-all ${
                      isDisabled
                        ? "border-line bg-panel opacity-60 cursor-not-allowed"
                        : selectedWorkspace === workspace.workspaceId
                        ? "border-ember bg-ember-tint"
                        : "border-line bg-card hover:bg-panel"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-body text-ink">{workspace.name}</span>
                        <Badge tone="neutral">{workspace.role.charAt(0).toUpperCase() + workspace.role.slice(1)}</Badge>
                        {workspace.sandbox && <Badge tone="neutral">Sandbox</Badge>}
                      </div>
                      {selectedWorkspace === workspace.workspaceId && !isDisabled && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                    {isDisabled && (
                      <p className="text-body-small text-muted mt-1">
                        Assistants are turned off in this workspace
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {!consent.workspaces.some(w => w.assistantsEnabled) && (
              <div className="mt-3 p-3 bg-panel rounded-sm">
                <p className="text-body-small text-muted">
                  None of your workspaces allow assistants. Ask an admin to turn them on in Settings → AI assistants.
                </p>
              </div>
            )}
          </div>

          {/* Access level */}
          {selectedWorkspace && (
            <div>
              <label className="text-label-mono text-muted block mb-2">ACCESS</label>
              <div className="space-y-2">
                {/* Read only */}
                <button
                  onClick={() => setSelectedScope("read")}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedScope === "read"
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-body-strong text-ink">Read</span>
                    {selectedScope === "read" && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-body-small text-muted">
                    See pipelines, runs, deployments, monitoring, recipes and usage.
                  </p>
                </button>

                {/* Read + propose */}
                <button
                  onClick={() => canPropose && setSelectedScope("read_propose")}
                  disabled={!canPropose}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    !canPropose
                      ? "border-line bg-panel opacity-60 cursor-not-allowed"
                      : selectedScope === "read_propose"
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                  title={!canPropose ? "Proposals are off for this workspace" : undefined}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-body-strong text-ink">Read + propose changes</span>
                    {selectedScope === "read_propose" && canPropose && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-body-small text-muted">
                    Also suggest changes like starting a sweep or rolling back. Nothing changes until you confirm.
                  </p>
                  {!canPropose && (
                    <p className="text-body-small text-ember-text mt-2">
                      {selectedWorkspaceData?.role === "viewer"
                        ? "Your role doesn't allow proposals"
                        : "Proposals are off for this workspace"}
                    </p>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Safety note */}
          <div className="flex items-start gap-2 text-body-small text-muted">
            <Shield size={16} className="flex-shrink-0 mt-0.5" />
            <p>
              The assistant runs code in a sandbox with no internet access. It acts as you, can't see your keys or secrets, and you can revoke it any time in Settings → AI assistants.
            </p>
          </div>

          {/* Previous grant hint */}
          {consent.workspaces.some(w => w.workspaceId === selectedWorkspace) && (
            <div className="flex items-start gap-2 p-3 bg-panel rounded-sm">
              <Info size={16} className="text-muted flex-shrink-0 mt-0.5" />
              <p className="text-body-small text-muted">
                You've connected {consent.clientName} before. Allowing again replaces the old access.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <Button
              variant="primary"
              onClick={handleAllow}
              disabled={!selectedWorkspace || isLoading}
              fullWidth
            >
              {isLoading ? "Returning you to " + consent.clientName + "..." : "Allow"}
            </Button>
            <Button variant="secondary" onClick={handleCancel} fullWidth>
              Cancel
            </Button>
          </div>
        </Card>

        {/* Debug toggle for demo */}
        <div className="mt-4 text-center">
          <button
            onClick={() => setUseUnverified(!useUnverified)}
            className="text-body-small text-muted hover:text-ink"
          >
            [Demo: {useUnverified ? "Show verified" : "Show unverified"}]
          </button>
        </div>
      </div>
    </div>
  );
}
