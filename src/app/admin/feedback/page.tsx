"use client";

import { useState, useEffect } from "react";
import { MessageSquare } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, Modal, ModalFooter, SegmentedControl } from "@/components/ui";

const feedbackItems = [
  {
    id: "fb_01",
    workspaceName: "Northwind ML",
    kind: "Missing feature",
    text: "Client wanted SMS alerts for sev1 incidents.",
    impact: "Blocked a deal",
    engagementTags: ["health", "northwind"],
    status: "planned",
    note: "Planned for Q1 via Twilio integration",
    createdAt: "2026-11-15T10:00:00Z",
  },
  {
    id: "fb_02",
    workspaceName: "Kente Retail",
    kind: "Bug",
    text: "Dashboard occasionally shows stale data after deployments",
    impact: "Has workaround",
    engagementTags: ["retail"],
    status: "received",
    note: "",
    createdAt: "2026-11-18T14:00:00Z",
  },
];

export default function AdminFeedbackPage() {
  const [filter, setFilter] = useState<"all" | "received" | "planned">("all");
  const [showSetStatus, setShowSetStatus] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState("received");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const filteredFeedback = feedbackItems.filter(f =>
    filter === "all" || f.status === filter
  );

  const statusTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    received: "neutral",
    planned: "promoted",
    shipped: "healthy",
    wont_do: "neutral",
  };

  const impactTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    "Blocked a deal": "alert",
    "Has workaround": "neutral",
    "Nice to have": "neutral",
  };

  const handleSetStatus = (feedbackId: string) => {
    setSelectedFeedback(feedbackId);
    const fb = feedbackItems.find(f => f.id === feedbackId);
    setNewStatus(fb?.status || "received");
    setNote(fb?.note || "");
    setReason("");
    setShowSetStatus(true);
  };

  const formatAge = (dateString: string) => {
    if (!now) return "";
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays < 1) return "Today";
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  };

  return (
    <AdminShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Product feedback</h1>
          <p className="text-body text-muted mt-1">
            Feature requests and issues from FDE engagements
          </p>
        </div>

        <SegmentedControl
          options={[
            { value: "all", label: "All" },
            { value: "received", label: "Received" },
            { value: "planned", label: "Planned" },
          ]}
          value={filter}
          onChange={(v) => setFilter(v as "all" | "received" | "planned")}
        />

        <Card>
          <div className="space-y-4">
            {filteredFeedback.map(fb => (
              <div key={fb.id} className="p-4 bg-panel rounded-sm">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{fb.kind}</Badge>
                    <Badge tone={impactTone[fb.impact]}>{fb.impact}</Badge>
                    <Badge tone={statusTone[fb.status]}>{fb.status}</Badge>
                  </div>
                  <Button variant="secondary" size="small" onClick={() => handleSetStatus(fb.id)}>
                    Set status
                  </Button>
                </div>
                <p className="text-body text-ink mb-2">{fb.text}</p>
                <div className="flex items-center gap-4 text-body-small text-muted">
                  <span>{fb.workspaceName}</span>
                  <span>·</span>
                  <span>{formatAge(fb.createdAt)}</span>
                  <div className="flex gap-1">
                    {fb.engagementTags.map(tag => (
                      <Badge key={tag} tone="neutral">{tag}</Badge>
                    ))}
                  </div>
                </div>
                {fb.note && (
                  <div className="mt-3 p-2 bg-card rounded-sm">
                    <p className="text-body-small text-muted">{fb.note}</p>
                  </div>
                )}
              </div>
            ))}

            {filteredFeedback.length === 0 && (
              <div className="py-12 text-center">
                <MessageSquare size={32} className="mx-auto mb-3 text-muted" />
                <p className="text-body text-muted">No feedback found</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Set Status Modal */}
      <Modal
        open={showSetStatus}
        onClose={() => setShowSetStatus(false)}
        title="Update feedback status"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-2">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {["received", "planned", "shipped", "wont_do"].map(s => (
                <button
                  key={s}
                  onClick={() => setNewStatus(s)}
                  className={`p-3 rounded-sm border text-left transition-all ${
                    newStatus === s
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <p className="text-body-strong text-ink capitalize">{s.replace("_", "'t ")}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Note to submitter</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="This will be shown to the person who submitted the feedback..."
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Internal reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you setting this status?"
              rows={2}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowSetStatus(false)}>
          <Button variant="primary" disabled={reason.length < 10}>
            Update status
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
