"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, Toggle, Modal, ModalFooter } from "@/components/ui";
import { featureFlags } from "@/lib/mock";

export default function AdminFlagsPage() {
  const [showEdit, setShowEdit] = useState(false);
  const [selectedFlag, setSelectedFlag] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const handleEdit = (flagKey: string) => {
    setSelectedFlag(flagKey);
    setShowEdit(true);
    setReason("");
  };

  const flag = featureFlags.find(f => f.key === selectedFlag);

  return (
    <AdminShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-heading-page text-ink">Feature flags</h1>
            <p className="text-body text-muted mt-1">
              Control feature rollouts across workspaces
            </p>
          </div>
          <Button variant="primary" icon={Plus}>
            Add flag
          </Button>
        </div>

        <Card>
          <div className="space-y-4">
            {featureFlags.map(flag => (
              <div
                key={flag.key}
                className="p-4 bg-panel rounded-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <code className="text-body-strong text-ink font-mono">{flag.key}</code>
                    <p className="text-body-small text-muted mt-1">{flag.description}</p>
                  </div>
                  <Button variant="secondary" size="small" onClick={() => handleEdit(flag.key)}>
                    Edit
                  </Button>
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-body-small text-muted">Default:</span>
                    <Badge tone={flag.defaultOn ? "healthy" : "neutral"}>
                      {flag.defaultOn ? "On" : "Off"}
                    </Badge>
                  </div>
                  {flag.enabledFor.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-body-small text-muted">Enabled for:</span>
                      {flag.enabledFor.map(id => (
                        <Badge key={id} tone="promoted">{id}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Edit Flag Modal */}
      <Modal
        open={showEdit}
        onClose={() => setShowEdit(false)}
        title={`Edit ${selectedFlag}`}
      >
        {flag && (
          <div className="space-y-4">
            <div>
              <p className="text-body text-muted">{flag.description}</p>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-line">
              <span className="text-body text-ink">Default state</span>
              <Toggle checked={flag.defaultOn} />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Enabled for specific workspaces/orgs</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {flag.enabledFor.map(id => (
                  <div key={id} className="flex items-center gap-1 px-2 py-1 bg-panel rounded-sm">
                    <span className="text-body-small text-ink">{id}</span>
                    <button className="text-muted hover:text-ember-text">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <input
                type="text"
                placeholder="Add workspace or org ID..."
                className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">Reason (required)</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why are you making this change?"
                rows={2}
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
              />
            </div>
          </div>
        )}
        <ModalFooter onCancel={() => setShowEdit(false)}>
          <Button variant="primary" disabled={reason.length < 10}>
            Save changes
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
