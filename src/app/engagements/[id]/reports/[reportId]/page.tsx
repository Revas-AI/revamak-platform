"use client";

import { useState, Suspense, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import {
  Plus, RefreshCw, Eye, FileText, Download, Share2, Check, Lock,
  GripVertical, ChevronDown, AlertTriangle, X
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, Modal, ModalFooter, Toggle
} from "@/components/ui";
import { engagements } from "@/lib/mock";

function ReportEditorLoading() {
  return (
    <AppShell section="FDE · REPORTS" title="Loading...">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-6 w-24 bg-panel rounded animate-pulse" />
          <div className="h-6 w-20 bg-panel rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_320px] gap-6">
          <div className="hidden lg:block">
            <Card>
              <div className="h-8 w-24 bg-panel rounded animate-pulse mb-4" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 bg-panel rounded animate-pulse" />
                ))}
              </div>
            </Card>
          </div>
          <Card className="min-h-[600px]">
            <div className="max-w-[760px] mx-auto p-8">
              <div className="h-8 w-32 bg-panel rounded animate-pulse mb-8" />
              <div className="h-10 w-3/4 bg-panel rounded animate-pulse mb-8" />
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-6 w-40 bg-panel rounded animate-pulse" />
                    <div className="h-20 bg-panel rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <div className="hidden lg:block">
            <Card>
              <div className="h-8 w-32 bg-panel rounded animate-pulse mb-4" />
              <div className="h-40 bg-panel rounded animate-pulse" />
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

type ReportKind = "pilot" | "monthly_review" | "incident_update" | "post_incident" | "security_pack" | "handover" | "quote";
type ReportState = "draft" | "final" | "shared";
type SectionKind = "generated" | "text";

interface ReportSection {
  id: string;
  key: string;
  title: string;
  kind: SectionKind;
  dataJson: string;
  textMarkdown: string;
  internalOnly: boolean;
  reviewed: boolean;
}

const kindLabels: Record<ReportKind, string> = {
  pilot: "Pilot report",
  monthly_review: "Monthly review",
  incident_update: "Incident update",
  post_incident: "Post-incident",
  security_pack: "Security pack",
  handover: "Handover runbook",
  quote: "Quote",
};

const getDefaultSections = (kind: ReportKind): ReportSection[] => {
  const common: ReportSection[] = [
    { id: "s1", key: "summary", title: "Executive summary", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
  ];

  switch (kind) {
    case "pilot":
      return [
        ...common,
        { id: "s2", key: "goal", title: "What we set out to do", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
        { id: "s3", key: "criteria", title: "Success criteria", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s4", key: "frontier", title: "Configurations tested", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s5", key: "cost", title: "Cost and margin", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: true, reviewed: true },
        { id: "s6", key: "recommendation", title: "Recommendation", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
      ];
    case "monthly_review":
      return [
        ...common,
        { id: "s2", key: "highlights", title: "Highlights", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
        { id: "s3", key: "criteria", title: "Success criteria", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s4", key: "sla", title: "SLA attainment", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s5", key: "incidents", title: "Incidents", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s6", key: "usage", title: "Usage", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s7", key: "next", title: "Next month", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
      ];
    case "incident_update":
      return [
        { id: "s1", key: "status", title: "Status", kind: "text", dataJson: "", textMarkdown: "**Investigating**", internalOnly: false, reviewed: false },
        { id: "s2", key: "impact", title: "Impact", kind: "generated", dataJson: "{}", textMarkdown: "", internalOnly: false, reviewed: true },
        { id: "s3", key: "what_happened", title: "What happened", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
        { id: "s4", key: "next_update", title: "Next update", kind: "text", dataJson: "", textMarkdown: "", internalOnly: false, reviewed: false },
      ];
    default:
      return common;
  }
};

function ReportEditorContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const engagementId = params.id as string;
  const reportId = params.reportId as string;
  const isNew = reportId === "new";
  const kind = (searchParams.get("kind") || "monthly_review") as ReportKind;

  const engagement = engagements.find(e => e.id === engagementId) || engagements[0];

  const [title, setTitle] = useState(isNew ? `${engagement.clientName}: ${kindLabels[kind]}` : "October monthly review");
  const [state, setState] = useState<ReportState>("draft");
  const [sections, setSections] = useState<ReportSection[]>(getDefaultSections(kind));
  const [selectedSection, setSelectedSection] = useState<string>(sections[0]?.id || "");
  const [previewAsClient, setPreviewAsClient] = useState(false);

  // Modals
  const [showShare, setShowShare] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Share form
  const [shareExpiry, setShareExpiry] = useState("90");
  const [sharePasscode, setSharePasscode] = useState("");
  const [notifyClient, setNotifyClient] = useState(true);
  const [shareLink, setShareLink] = useState("");

  // Client-side date for display
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const selectedSectionData = sections.find(s => s.id === selectedSection);
  const unreviewedSections = sections.filter(s => s.kind === "text" && !s.reviewed);
  const canFinalize = unreviewedSections.length === 0;

  const handleRefreshData = () => {
    console.log("Refreshing data...");
  };

  const handleFinalize = () => {
    setState("final");
  };

  const handleShare = () => {
    const token = Math.random().toString(36).substring(2, 10);
    setShareLink(`https://share.revamak.app/r/${token}`);
    setState("shared");
  };

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsExporting(false);
    setShowExport(false);
    // Trigger download
    console.log("Downloading PDF...");
  };

  const updateSectionText = (sectionId: string, text: string) => {
    setSections(sections.map(s =>
      s.id === sectionId ? { ...s, textMarkdown: text, reviewed: false } : s
    ));
  };

  const toggleSectionReviewed = (sectionId: string) => {
    setSections(sections.map(s =>
      s.id === sectionId ? { ...s, reviewed: !s.reviewed } : s
    ));
  };

  const toggleSectionInternal = (sectionId: string) => {
    setSections(sections.map(s =>
      s.id === sectionId ? { ...s, internalOnly: !s.internalOnly } : s
    ));
  };

  const visibleSections = previewAsClient
    ? sections.filter(s => !s.internalOnly)
    : sections;

  return (
    <AppShell
      section="FDE · REPORTS"
      title={title}
    >
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="neutral">{kindLabels[kind]}</Badge>
          <Badge tone="neutral">Client</Badge>
          <Badge tone={state === "draft" ? "neutral" : state === "final" ? "healthy" : "promoted"}>
            {state === "draft" ? "Draft" : state === "final" ? "Final" : "Shared"}
          </Badge>
          <span className="text-body-small text-muted">Data as of {now ? `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : "..."}</span>

          <div className="flex-1" />

          <div className="flex gap-2">
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={handleRefreshData}
              disabled={state !== "draft"}
            >
              Refresh data
            </Button>
            <Button
              variant="secondary"
              icon={Eye}
              onClick={() => setPreviewAsClient(!previewAsClient)}
            >
              {previewAsClient ? "Exit preview" : "Preview as client"}
            </Button>
            {state === "draft" && (
              <Button
                variant="primary"
                onClick={handleFinalize}
                disabled={!canFinalize}
                title={!canFinalize ? `Review these sections first: ${unreviewedSections.map(s => s.title).join(", ")}` : ""}
              >
                Finalize
              </Button>
            )}
            {state !== "draft" && (
              <>
                <Button variant="primary" icon={Share2} onClick={() => setShowShare(true)}>
                  Share
                </Button>
                <Button variant="secondary" icon={Download} onClick={() => setShowExport(true)}>
                  Export PDF
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Preview banner */}
        {previewAsClient && (
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-center gap-3">
            <Eye size={16} className="text-ember-text" />
            <span className="text-body text-ember-text">Previewing as {engagement.clientName}</span>
            <button
              onClick={() => setPreviewAsClient(false)}
              className="ml-auto text-body-small text-ember-text hover:underline"
            >
              Exit preview
            </button>
          </div>
        )}

        {/* Finalize warning */}
        {!canFinalize && state === "draft" && (
          <div className="p-3 bg-panel border border-line rounded-sm flex items-center gap-3">
            <AlertTriangle size={16} className="text-muted" />
            <span className="text-body-small text-muted">
              Review these sections before finalizing: {unreviewedSections.map(s => s.title).join(", ")}
            </span>
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_320px] gap-6">
          {/* Left: Section outline */}
          <div className="hidden lg:block">
            <Card>
              <SectionHeader title="Sections" />
              <div className="space-y-1">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setSelectedSection(section.id)}
                    className={`w-full flex items-center gap-2 p-2 rounded-sm text-left transition-colors ${
                      selectedSection === section.id
                        ? "bg-ember-tint text-ember-text"
                        : "hover:bg-panel text-ink"
                    }`}
                  >
                    <GripVertical size={14} className="text-muted cursor-grab" />
                    <span className="flex-1 text-body-small truncate">{section.title}</span>
                    {section.kind === "text" && !section.reviewed && (
                      <span className="w-2 h-2 rounded-full bg-ember" title="Needs review" />
                    )}
                    {section.internalOnly && (
                      <Lock size={12} className="text-muted" />
                    )}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowAddSection(true)}
                className="w-full mt-2 p-2 text-body-small text-ember-text hover:bg-panel rounded-sm text-left"
              >
                + Add section
              </button>
            </Card>
          </div>

          {/* Mobile section selector */}
          <div className="lg:hidden">
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.title} {section.kind === "text" && !section.reviewed ? "⚠" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Center: Document preview */}
          <Card className="bg-white min-h-[600px]">
            <div className="max-w-[760px] mx-auto p-8">
              {/* Logo placeholder */}
              <div className="w-32 h-8 bg-panel rounded mb-8" />

              {/* Title */}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={state !== "draft"}
                className="w-full text-heading-page text-ink bg-transparent border-none outline-none mb-8"
              />

              {/* Sections */}
              <div className="space-y-8">
                {visibleSections.map((section) => (
                  <div
                    key={section.id}
                    className={`${section.internalOnly && !previewAsClient ? "border-l-2 border-dashed border-line pl-4" : ""}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-heading-section text-ink">{section.title}</h2>
                      {section.internalOnly && !previewAsClient && (
                        <Badge tone="neutral"><Lock size={10} className="mr-1" />Internal</Badge>
                      )}
                    </div>

                    {section.kind === "generated" ? (
                      <div className="p-4 bg-panel rounded-sm text-center text-muted">
                        Generated content placeholder
                      </div>
                    ) : (
                      <div className="text-body text-ink whitespace-pre-wrap">
                        {section.textMarkdown || (
                          <span className="text-muted italic">Click to edit...</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Right: Section inspector */}
          <div className="hidden lg:block">
            {selectedSectionData && (
              <Card>
                <SectionHeader title={selectedSectionData.title} />

                {selectedSectionData.kind === "text" ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-body-small text-muted block mb-1">Content</label>
                      <textarea
                        value={selectedSectionData.textMarkdown}
                        onChange={(e) => updateSectionText(selectedSectionData.id, e.target.value)}
                        disabled={state !== "draft"}
                        rows={8}
                        className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
                        placeholder="Write your content here..."
                      />
                    </div>

                    <Button variant="secondary" fullWidth disabled={state !== "draft"}>
                      Draft with AI
                    </Button>

                    <div className="flex items-center justify-between py-2 border-t border-line">
                      <span className="text-body-small text-muted">Reviewed</span>
                      <Toggle
                        checked={selectedSectionData.reviewed}
                        onChange={() => toggleSectionReviewed(selectedSectionData.id)}
                        disabled={state !== "draft"}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-body-small text-muted">
                      This section is generated from data. Content updates automatically when you refresh.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between py-2 border-t border-line mt-4">
                  <span className="text-body-small text-muted">Internal only</span>
                  <Toggle
                    checked={selectedSectionData.internalOnly}
                    onChange={() => toggleSectionInternal(selectedSectionData.id)}
                    disabled={state !== "draft"}
                  />
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <Modal
        open={showShare}
        onClose={() => setShowShare(false)}
        title="Share report"
      >
        <div className="space-y-4">
          {!shareLink ? (
            <>
              <div>
                <label className="text-body-small text-muted block mb-1">Link expires after</label>
                <select
                  value={shareExpiry}
                  onChange={(e) => setShareExpiry(e.target.value)}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                >
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="365">1 year</option>
                </select>
              </div>

              <div>
                <label className="text-body-small text-muted block mb-1">Passcode (optional)</label>
                <input
                  type="password"
                  value={sharePasscode}
                  onChange={(e) => setSharePasscode(e.target.value)}
                  placeholder="Leave empty for no passcode"
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                />
                <p className="text-body-small text-muted mt-1">Send the passcode separately for security.</p>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-body text-ink">Notify client users</span>
                <Toggle checked={notifyClient} onChange={setNotifyClient} />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-healthy-tint border border-healthy rounded-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Check size={16} className="text-healthy" />
                  <span className="text-body-strong text-ink">Link created</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="flex-1 h-10 px-3 bg-card border border-line rounded-sm text-body text-ink font-mono text-sm"
                  />
                  <Button variant="secondary" onClick={() => navigator.clipboard.writeText(shareLink)}>
                    Copy
                  </Button>
                </div>
              </div>
              <p className="text-body-small text-muted">
                Expires in {shareExpiry} days. {notifyClient && "Client users will be notified."}
              </p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => { setShowShare(false); setShareLink(""); }}>
          {!shareLink ? (
            <Button variant="primary" onClick={handleShare}>
              Create link
            </Button>
          ) : (
            <Button variant="primary" onClick={() => { setShowShare(false); setShareLink(""); }}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Export Modal */}
      <Modal
        open={showExport}
        onClose={() => setShowExport(false)}
        title="Export report"
      >
        <div className="space-y-4">
          {!isExporting ? (
            <p className="text-body text-muted">
              Export this report as a PDF document. Internal-only sections will be excluded.
            </p>
          ) : (
            <div className="py-8 text-center">
              <div className="w-8 h-8 border-2 border-ember border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-body-strong text-ink">Preparing PDF...</p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowExport(false)}>
          {!isExporting && (
            <Button variant="primary" icon={Download} onClick={handleExport}>
              Download PDF
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Add Section Modal */}
      <Modal
        open={showAddSection}
        onClose={() => setShowAddSection(false)}
        title="Add section"
      >
        <div className="space-y-2">
          <button
            onClick={() => {
              setSections([...sections, {
                id: `s_${Date.now()}`,
                key: "custom",
                title: "New section",
                kind: "text",
                dataJson: "",
                textMarkdown: "",
                internalOnly: false,
                reviewed: false,
              }]);
              setShowAddSection(false);
            }}
            className="w-full p-3 rounded-sm border border-line bg-card hover:bg-panel text-left"
          >
            <p className="text-body-strong text-ink">Text section</p>
            <p className="text-body-small text-muted">Write custom content</p>
          </button>
        </div>

        <ModalFooter onCancel={() => setShowAddSection(false)} />
      </Modal>
    </AppShell>
  );
}

export default function ReportEditorPage() {
  return (
    <Suspense fallback={<ReportEditorLoading />}>
      <ReportEditorContent />
    </Suspense>
  );
}
