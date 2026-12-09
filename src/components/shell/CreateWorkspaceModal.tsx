"use client";

import { useState } from "react";
import { Plus, X, Check } from "lucide-react";
import { Modal, ModalFooter, ModalStepper, Button, Badge } from "@/components/ui";
import { workspaceModes } from "@/lib/mock";

type Invite = { email: string; role: string };

interface CreateWorkspaceModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (name: string) => void;
}

export function CreateWorkspaceModal({ open, onClose, onCreated }: CreateWorkspaceModalProps) {
  const [step, setStep] = useState(1);
  const [workspaceName, setWorkspaceName] = useState("");
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [invites, setInvites] = useState<Invite[]>([{ email: "", role: "Engineer" }]);
  const [isCreating, setIsCreating] = useState(false);

  const workspaceSlug = workspaceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const handleClose = () => {
    // Reset state
    setStep(1);
    setWorkspaceName("");
    setSelectedMode(null);
    setInvites([{ email: "", role: "Engineer" }]);
    setIsCreating(false);
    onClose();
  };

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const addInvite = () => {
    setInvites([...invites, { email: "", role: "Engineer" }]);
  };

  const removeInvite = (index: number) => {
    if (invites.length > 1) {
      setInvites(invites.filter((_, i) => i !== index));
    }
  };

  const updateInvite = (index: number, field: keyof Invite, value: string) => {
    setInvites(invites.map((inv, i) => (i === index ? { ...inv, [field]: value } : inv)));
  };

  const handleCreate = async () => {
    setIsCreating(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onCreated(workspaceName);
    handleClose();
    // Navigate to new workspace (in a real app)
    window.location.href = "/";
  };

  const handleSkipAndCreate = async () => {
    setIsCreating(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onCreated(workspaceName);
    handleClose();
    window.location.href = "/";
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={step === 1 ? "Create workspace" : "Invite team"}
      step={{ current: step, total: 2 }}
    >
      <ModalStepper steps={2} current={step} />

      {/* Step 1: Workspace details */}
      {step === 1 && (
        <div className="space-y-6">
          <p className="text-body text-muted">
            Create a new workspace for your team. Each workspace has its own pipelines, deployments, and billing.
          </p>

          {/* Workspace name */}
          <div>
            <label className="text-body-small text-muted block mb-1">Workspace name</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="e.g., Acme ML"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              autoFocus
            />
            {workspaceSlug && (
              <p className="text-body-small text-muted mt-1">
                URL: revamak.app/{workspaceSlug}
              </p>
            )}
          </div>

          {/* Mode selection */}
          <div>
            <label className="text-label-mono text-muted block mb-2">MODE</label>
            <div className="space-y-2">
              {workspaceModes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setSelectedMode(mode.id)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedMode === mode.id
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{mode.name}</p>
                      <p className="text-body-small text-muted">{mode.description}</p>
                    </div>
                    {selectedMode === mode.id && (
                      <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Invite team */}
      {step === 2 && (
        <div className="space-y-6">
          <p className="text-body text-muted">
            Invite your team to collaborate. You can skip this and invite people later from Settings.
          </p>

          <div className="space-y-3">
            {invites.map((invite, index) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="email"
                    value={invite.email}
                    onChange={(e) => updateInvite(index, "email", e.target.value)}
                    placeholder="email@example.com"
                    className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                </div>
                <select
                  value={invite.role}
                  onChange={(e) => updateInvite(index, "role", e.target.value)}
                  className="w-28 h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="Engineer">Engineer</option>
                  <option value="Admin">Admin</option>
                  <option value="Viewer">Viewer</option>
                </select>
                {invites.length > 1 && (
                  <button
                    onClick={() => removeInvite(index)}
                    className="h-11 px-2 text-muted hover:text-ink"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={addInvite}
            className="text-body text-ember-text hover:underline flex items-center gap-1"
          >
            <Plus size={16} />
            Add another
          </button>

          {/* Summary */}
          <div className="p-4 bg-panel rounded-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Workspace</span>
              <span className="text-body-strong text-ink">{workspaceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Mode</span>
              <span className="text-body text-ink">
                {workspaceModes.find((m) => m.id === selectedMode)?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-body-small text-muted">Invites</span>
              <span className="text-body text-ink">
                {invites.filter((i) => i.email).length} people
              </span>
            </div>
          </div>
        </div>
      )}

      <ModalFooter onCancel={handleClose}>
        {step > 1 && (
          <Button variant="secondary" onClick={handleBack} disabled={isCreating}>
            Back
          </Button>
        )}
        {step === 1 ? (
          <Button
            variant="primary"
            onClick={handleNext}
            disabled={!workspaceName || !selectedMode}
          >
            Continue
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleSkipAndCreate}
              disabled={isCreating}
            >
              {isCreating ? "Creating..." : "Skip & create"}
            </Button>
            <Button
              variant="ember"
              onClick={handleCreate}
              disabled={isCreating || invites.filter((i) => i.email).length === 0}
            >
              {isCreating ? "Creating..." : "Invite & create"}
            </Button>
          </div>
        )}
      </ModalFooter>
    </Modal>
  );
}
