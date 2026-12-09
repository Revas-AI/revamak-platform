"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, BookOpen, Lightbulb, MessageSquare, Share2, Users, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, SegmentedControl, EmptyState
} from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { playbooks, lessons } from "@/lib/mock";

type TabValue = "playbooks" | "lessons" | "feedback";

export default function PlaybooksPage() {
  const router = useRouter();
  const isEmpty = useShowEmpty();

  const [activeTab, setActiveTab] = useState<TabValue>("playbooks");
  const [showNewPlaybook, setShowNewPlaybook] = useState(false);
  const [showNewLesson, setShowNewLesson] = useState(false);
  const [showNewFeedback, setShowNewFeedback] = useState(false);

  // New playbook form
  const [playbookTitle, setPlaybookTitle] = useState("");
  const [playbookTags, setPlaybookTags] = useState("");

  // New lesson form
  const [lessonText, setLessonText] = useState("");
  const [lessonTags, setLessonTags] = useState("");

  // New feedback form
  const [feedbackKind, setFeedbackKind] = useState<"missing_feature" | "bug" | "improvement">("missing_feature");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackImpact, setFeedbackImpact] = useState<"blocker" | "workaround" | "nice_to_have">("workaround");

  // Client-side date for relative time calculations
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const handleCreatePlaybook = () => {
    console.log("Creating playbook:", { title: playbookTitle, tags: playbookTags });
    setShowNewPlaybook(false);
    setPlaybookTitle("");
    setPlaybookTags("");
  };

  const handleCreateLesson = () => {
    console.log("Creating lesson:", { text: lessonText, tags: lessonTags });
    setShowNewLesson(false);
    setLessonText("");
    setLessonTags("");
  };

  const handleCreateFeedback = () => {
    console.log("Creating feedback:", { kind: feedbackKind, text: feedbackText, impact: feedbackImpact });
    setShowNewFeedback(false);
    setFeedbackText("");
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays < 1) return "Today";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const tabs: { value: TabValue; label: string }[] = [
    { value: "playbooks", label: "Playbooks" },
    { value: "lessons", label: "Lessons" },
    { value: "feedback", label: "Product feedback" },
  ];

  if (isEmpty) {
    return (
      <AppShell
        section="FDE"
        title="Playbooks"
        action={{ label: "New playbook", icon: Plus, onClick: () => setShowNewPlaybook(true) }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={BookOpen}
            title="No playbooks yet"
            description="A playbook bundles criteria, handover items, and recipes for a specific use case."
            action={{
              label: "New playbook",
              icon: Plus,
              onClick: () => setShowNewPlaybook(true),
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="FDE"
      title="Playbooks"
      action={{
        label: activeTab === "playbooks" ? "New playbook" : activeTab === "lessons" ? "Add lesson" : "Submit feedback",
        icon: Plus,
        onClick: () => {
          if (activeTab === "playbooks") setShowNewPlaybook(true);
          else if (activeTab === "lessons") setShowNewLesson(true);
          else setShowNewFeedback(true);
        },
      }}
    >
      <div className="space-y-6">
        <SegmentedControl
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* Playbooks tab */}
        {activeTab === "playbooks" && (
          <Card>
            <SectionHeader title="Playbooks" subtitle="Reusable templates for engagements" />

            {/* Desktop table */}
            <div className="hidden md:block">
              <DataTable
                columns={[
                  {
                    key: "title",
                    header: "Playbook",
                    className: "w-1/4",
                    render: (item) => (
                      <div>
                        <p className="text-body-strong text-ink">{item.title}</p>
                        <div className="flex gap-1 mt-1">
                          {item.tags.map(tag => (
                            <Badge key={tag} tone="neutral">{tag}</Badge>
                          ))}
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "version",
                    header: "Version",
                    render: (item) => <span className="text-body text-muted">v{item.version}</span>,
                  },
                  {
                    key: "criteria",
                    header: "Criteria",
                    render: (item) => <span className="text-body text-ink">{item.criteriaCount}</span>,
                  },
                  {
                    key: "handover",
                    header: "Handover",
                    render: (item) => <span className="text-body text-ink">{item.handoverCount}</span>,
                  },
                  {
                    key: "owner",
                    header: "Owner",
                    render: (item) => <span className="text-body text-muted">{item.ownerName}</span>,
                  },
                  {
                    key: "shared",
                    header: "Shared",
                    render: (item) => (
                      <div className="flex gap-2">
                        {item.sharedWithOrg && (
                          <span title="Shared with org" className="text-muted"><Users size={14} /></span>
                        )}
                        {item.sharedWithAcademy && (
                          <span title="Shared with Academy" className="text-ember-text"><Share2 size={14} /></span>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: "action",
                    header: "",
                    render: () => (
                      <button className="text-muted hover:text-ink">
                        <ChevronRight size={16} />
                      </button>
                    ),
                  },
                ]}
                data={playbooks}
                keyField="id"
              />
            </div>

            {/* Mobile list */}
            <div className="md:hidden">
              <ListRowGroup>
                {playbooks.map((playbook) => (
                  <ListRow
                    key={playbook.id}
                    title={playbook.title}
                    meta={`v${playbook.version} · ${playbook.criteriaCount} criteria · ${playbook.ownerName}`}
                    trailing={
                      <div className="flex gap-1">
                        {playbook.tags.map(tag => (
                          <Badge key={tag} tone="neutral">{tag}</Badge>
                        ))}
                      </div>
                    }
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>
        )}

        {/* Lessons tab */}
        {activeTab === "lessons" && (
          <Card>
            <SectionHeader title="Lessons learned" subtitle="Insights from past engagements" />
            <div className="space-y-4">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="p-4 bg-panel rounded-sm">
                  <div className="flex items-start gap-3">
                    <Lightbulb size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-body text-ink">{lesson.text}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-body-small text-muted">{lesson.authorName}</span>
                        <span className="text-body-small text-muted">·</span>
                        <span className="text-body-small text-muted">{formatRelativeTime(lesson.createdAt)}</span>
                        <div className="flex gap-1 ml-2">
                          {lesson.tags.map(tag => (
                            <Badge key={tag} tone="neutral">{tag}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Feedback tab */}
        {activeTab === "feedback" && (
          <Card>
            <SectionHeader title="Product feedback" subtitle="Feature requests and issues reported to Revamak" />
            <div className="space-y-4">
              <div className="p-4 bg-panel rounded-sm">
                <div className="flex items-start gap-3">
                  <MessageSquare size={20} className="text-muted flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge tone="neutral">Missing feature</Badge>
                      <Badge tone="healthy">Planned</Badge>
                    </div>
                    <p className="text-body text-ink">Client wanted SMS alerts for sev1 incidents.</p>
                    <p className="text-body-small text-muted mt-2">Planned for Q1 via Twilio integration.</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* New Playbook Modal */}
      <Modal
        open={showNewPlaybook}
        onClose={() => setShowNewPlaybook(false)}
        title="New playbook"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Title</label>
            <input
              type="text"
              value={playbookTitle}
              onChange={(e) => setPlaybookTitle(e.target.value)}
              placeholder="e.g., Clinical triage"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Tags</label>
            <input
              type="text"
              value={playbookTags}
              onChange={(e) => setPlaybookTags(e.target.value)}
              placeholder="health, triage"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewPlaybook(false)}>
          <Button variant="primary" onClick={handleCreatePlaybook} disabled={!playbookTitle}>
            Create playbook
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Lesson Modal */}
      <Modal
        open={showNewLesson}
        onClose={() => setShowNewLesson(false)}
        title="Add lesson"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">What did you learn?</label>
            <textarea
              value={lessonText}
              onChange={(e) => setLessonText(e.target.value)}
              placeholder="Describe the insight..."
              rows={4}
              maxLength={1000}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
            <p className="text-body-small text-muted mt-1">{lessonText.length}/1,000</p>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Tags</label>
            <input
              type="text"
              value={lessonTags}
              onChange={(e) => setLessonTags(e.target.value)}
              placeholder="health, evals"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewLesson(false)}>
          <Button variant="primary" onClick={handleCreateLesson} disabled={!lessonText}>
            Add lesson
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Feedback Modal */}
      <Modal
        open={showNewFeedback}
        onClose={() => setShowNewFeedback(false)}
        title="Submit product feedback"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Type</label>
            <select
              value={feedbackKind}
              onChange={(e) => setFeedbackKind(e.target.value as typeof feedbackKind)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="missing_feature">Missing feature</option>
              <option value="bug">Bug</option>
              <option value="improvement">Improvement</option>
            </select>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Description</label>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="What would help?"
              rows={4}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Impact</label>
            <select
              value={feedbackImpact}
              onChange={(e) => setFeedbackImpact(e.target.value as typeof feedbackImpact)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="blocker">Blocker</option>
              <option value="workaround">Has workaround</option>
              <option value="nice_to_have">Nice to have</option>
            </select>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewFeedback(false)}>
          <Button variant="primary" onClick={handleCreateFeedback} disabled={!feedbackText}>
            Submit feedback
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
