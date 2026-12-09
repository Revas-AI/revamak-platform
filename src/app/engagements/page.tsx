"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, Search, ChevronRight, Pause, X } from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  EmptyState, Modal, ModalFooter, ModalStepper, SegmentedControl
} from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import {
  engagements, playbooks,
  type Engagement, type EngagementStage, type ContactRole
} from "@/lib/mock";

type StageFilter = "all" | EngagementStage;

const stageTone: Record<EngagementStage, "healthy" | "neutral" | "alert" | "promoted"> = {
  discovery: "neutral",
  pilot: "neutral",
  production: "healthy",
  handover: "neutral",
  closed: "neutral",
  paused: "neutral",
  lost: "alert",
};

const stageLabel: Record<EngagementStage, string> = {
  discovery: "Discovery",
  pilot: "Pilot",
  production: "Production",
  handover: "Handover",
  closed: "Closed",
  paused: "Paused",
  lost: "Lost",
};

const contactRoleLabel: Record<ContactRole, string> = {
  decision_maker: "Decision maker",
  domain_expert: "Domain expert",
  it_security: "IT/Security",
  billing: "Billing",
  other: "Other",
};

export default function EngagementsPage() {
  const router = useRouter();
  const isEmpty = useShowEmpty();

  // Filters
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // New engagement modal
  const [showNewEngagement, setShowNewEngagement] = useState(false);
  const [engagementStep, setEngagementStep] = useState(1);

  // Form state - Step 1
  const [engagementName, setEngagementName] = useState("");
  const [engagementClient, setEngagementClient] = useState("");
  const [engagementGoal, setEngagementGoal] = useState("");
  const [engagementStartDate, setEngagementStartDate] = useState("");
  const [engagementTargetDate, setEngagementTargetDate] = useState("");
  const [engagementLead, setEngagementLead] = useState("");
  const [engagementTags, setEngagementTags] = useState("");
  const [selectedPlaybook, setSelectedPlaybook] = useState<string | null>(null);

  // Form state - Step 2
  const [contacts, setContacts] = useState<{ name: string; email: string; role: ContactRole; invite: boolean }[]>([
    { name: "", email: "", role: "decision_maker", invite: false }
  ]);
  const [contractType, setContractType] = useState<"fixed_fee" | "retainer" | "time_and_materials" | "usage_only">("retainer");
  const [contractValue, setContractValue] = useState("");
  const [contractCurrency, setContractCurrency] = useState("USD");
  const [contractRenewal, setContractRenewal] = useState("");
  const [contractReference, setContractReference] = useState("");

  // Client-side date for relative time calculations
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const filteredEngagements = engagements.filter(e => {
    if (stageFilter !== "all" && e.stage !== stageFilter) return false;
    if (searchQuery && !e.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !e.clientName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleNewEngagement = () => {
    setShowNewEngagement(true);
    setEngagementStep(1);
    setEngagementName("");
    setEngagementClient("");
    setEngagementGoal("");
    setEngagementStartDate("");
    setEngagementTargetDate("");
    setEngagementLead("");
    setEngagementTags("");
    setSelectedPlaybook(null);
    setContacts([{ name: "", email: "", role: "decision_maker", invite: false }]);
    setContractType("retainer");
    setContractValue("");
    setContractCurrency("USD");
    setContractRenewal("");
    setContractReference("");
  };

  const handleCreateEngagement = () => {
    console.log("Creating engagement:", {
      name: engagementName,
      client: engagementClient,
      goal: engagementGoal,
      startDate: engagementStartDate,
      targetDate: engagementTargetDate,
      lead: engagementLead,
      tags: engagementTags,
      playbook: selectedPlaybook,
      contacts,
      contract: { type: contractType, value: contractValue, currency: contractCurrency, renewal: contractRenewal, reference: contractReference }
    });
    setShowNewEngagement(false);
    router.push("/engagements/eng_new");
  };

  const addContact = () => {
    setContacts([...contacts, { name: "", email: "", role: "other", invite: false }]);
  };

  const updateContact = (index: number, field: string, value: string | boolean) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const removeContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  const getCriteriaMet = (engagement: Engagement) => {
    // Mock: derive from portfolio data or return placeholder
    if (engagement.id === "eng_northwind_triage") return { met: 4, total: 5 };
    if (engagement.id === "eng_kente_faq") return { met: 2, total: 3 };
    return { met: 0, total: 0 };
  };

  const getNextDue = (engagement: Engagement) => {
    if (engagement.id === "eng_northwind_triage") return "Monthly review due 1 Dec";
    if (engagement.id === "eng_kente_faq") return "Pilot report sign-off";
    if (engagement.id === "eng_ashanti_credit") return "Send quote";
    return "—";
  };

  const formatRelativeDate = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
    if (diffDays === 0) return "Today";
    if (diffDays <= 7) return `${diffDays}d`;
    if (diffDays <= 30) return `${Math.ceil(diffDays / 7)}w`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const isOverdue = (dateString: string) => {
    if (!now) return false;
    return new Date(dateString) < now;
  };

  if (isEmpty) {
    return (
      <AppShell
        section="FDE"
        title="Engagements"
        action={{ label: "New engagement", icon: Plus, onClick: handleNewEngagement }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Users}
            title="No engagements yet"
            description="An engagement tracks one client project from first call to handover."
            action={{
              label: "New engagement",
              icon: Plus,
              onClick: handleNewEngagement,
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="FDE"
      title="Engagements"
      action={{ label: "New engagement", icon: Plus, onClick: handleNewEngagement }}
    >
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <SegmentedControl
            options={[
              { value: "all" as const, label: "All" },
              { value: "discovery" as const, label: "Discovery" },
              { value: "pilot" as const, label: "Pilot" },
              { value: "production" as const, label: "Production" },
              { value: "handover" as const, label: "Handover" },
            ]}
            value={stageFilter}
            onChange={setStageFilter}
          />
          <div className="relative flex-1 max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search engagements..."
              className="w-full h-9 pl-9 pr-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        {/* Engagements table */}
        <Card>
          {/* Desktop table */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                {
                  key: "name",
                  header: "Engagement",
                  className: "w-1/4",
                  render: (item) => (
                    <div>
                      <p className="text-body-strong text-ink">{item.name}</p>
                      <p className="text-body-small text-muted">{item.clientName}</p>
                    </div>
                  ),
                },
                {
                  key: "stage",
                  header: "Stage",
                  render: (item) => (
                    <div className="flex items-center gap-1">
                      {(item.stage === "paused" || item.stage === "lost") && (
                        <span className="text-muted">{item.stage === "paused" ? <Pause size={14} /> : <X size={14} />}</span>
                      )}
                      <Badge tone={stageTone[item.stage]}>{stageLabel[item.stage]}</Badge>
                    </div>
                  ),
                },
                {
                  key: "lead",
                  header: "Lead",
                  render: (item) => (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-panel flex items-center justify-center text-body-small text-muted">
                        {item.leadName.charAt(0)}
                      </div>
                      <span className="text-body text-ink">{item.leadName.split(" ")[0]}</span>
                    </div>
                  ),
                },
                {
                  key: "criteria",
                  header: "Criteria",
                  render: (item) => {
                    const { met, total } = getCriteriaMet(item);
                    if (total === 0) return <span className="text-muted">—</span>;
                    const pct = (met / total) * 100;
                    return (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-panel rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct === 100 ? "bg-healthy" : "bg-ember"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-body-small text-muted">{met}/{total}</span>
                      </div>
                    );
                  },
                },
                {
                  key: "targetDate",
                  header: "Target",
                  render: (item) => (
                    <span className={isOverdue(item.targetDate) ? "text-ember-text" : "text-ink"}>
                      {formatRelativeDate(item.targetDate)}
                    </span>
                  ),
                },
                {
                  key: "nextDue",
                  header: "Next due",
                  render: (item) => (
                    <span className="text-body-small text-muted">{getNextDue(item)}</span>
                  ),
                },
                {
                  key: "action",
                  header: "",
                  render: (item) => (
                    <button
                      onClick={() => router.push(`/engagements/${item.id}`)}
                      className="text-muted hover:text-ink"
                    >
                      <ChevronRight size={16} />
                    </button>
                  ),
                },
              ]}
              data={filteredEngagements}
              keyField="id"
              onRowClick={(item) => router.push(`/engagements/${item.id}`)}
            />
          </div>

          {/* Mobile list */}
          <div className="md:hidden">
            <ListRowGroup>
              {filteredEngagements.map((engagement) => {
                const { met, total } = getCriteriaMet(engagement);
                return (
                  <ListRow
                    key={engagement.id}
                    title={engagement.name}
                    meta={`${engagement.clientName} · ${engagement.leadName}`}
                    trailing={
                      <div className="flex items-center gap-2">
                        {total > 0 && <span className="text-body-small text-muted">{met}/{total}</span>}
                        <Badge tone={stageTone[engagement.stage]}>{stageLabel[engagement.stage]}</Badge>
                      </div>
                    }
                    onClick={() => router.push(`/engagements/${engagement.id}`)}
                  />
                );
              })}
            </ListRowGroup>
          </div>
        </Card>
      </div>

      {/* New Engagement Modal */}
      <Modal
        open={showNewEngagement}
        onClose={() => setShowNewEngagement(false)}
        title={engagementStep === 1 ? "New engagement" : "Contacts and contract"}
        step={{ current: engagementStep, total: 2 }}
      >
        <ModalStepper steps={2} current={engagementStep} />

        {/* Step 1: Basics */}
        {engagementStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="text-body-small text-muted block mb-1">Engagement name</label>
              <input
                type="text"
                value={engagementName}
                onChange={(e) => setEngagementName(e.target.value)}
                placeholder="e.g., Northwind Clinics: triage assistant"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Client</label>
              <select
                value={engagementClient}
                onChange={(e) => setEngagementClient(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select or create later...</option>
                <option value="northwind_clinics">Northwind Clinics</option>
                <option value="kente_retail">Kente Retail</option>
                <option value="create">+ Create client workspace</option>
              </select>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Goal</label>
              <textarea
                value={engagementGoal}
                onChange={(e) => setEngagementGoal(e.target.value)}
                placeholder="What does success look like?"
                rows={3}
                maxLength={2000}
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
              />
              <p className="text-body-small text-muted mt-1">{engagementGoal.length}/2,000</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-body-small text-muted block mb-1">Start date</label>
                <input
                  type="date"
                  value={engagementStartDate}
                  onChange={(e) => setEngagementStartDate(e.target.value)}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
              </div>
              <div>
                <label className="text-body-small text-muted block mb-1">Target date</label>
                <input
                  type="date"
                  value={engagementTargetDate}
                  onChange={(e) => setEngagementTargetDate(e.target.value)}
                  className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                />
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Lead</label>
              <select
                value={engagementLead}
                onChange={(e) => setEngagementLead(e.target.value)}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              >
                <option value="">Select lead...</option>
                <option value="usr_ama">Ama Owusu</option>
                <option value="usr_kofi">Kofi Mensah</option>
              </select>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Tags</label>
              <input
                type="text"
                value={engagementTags}
                onChange={(e) => setEngagementTags(e.target.value)}
                placeholder="health, triage, nlp"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>

            {/* Playbook suggestions */}
            {engagementTags && (
              <div>
                <label className="text-body-small text-muted block mb-2">Start from a playbook</label>
                <div className="space-y-2">
                  {playbooks.filter(p => p.tags.some(t => engagementTags.toLowerCase().includes(t))).map(playbook => (
                    <button
                      key={playbook.id}
                      onClick={() => setSelectedPlaybook(selectedPlaybook === playbook.id ? null : playbook.id)}
                      className={`w-full p-3 rounded-sm border text-left transition-all ${
                        selectedPlaybook === playbook.id
                          ? "border-ember bg-ember-tint"
                          : "border-line bg-card hover:bg-panel"
                      }`}
                    >
                      <p className="text-body-strong text-ink">{playbook.title}</p>
                      <p className="text-body-small text-muted">v{playbook.version} · {playbook.criteriaCount} criteria, {playbook.handoverCount} handover items</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Contacts and contract */}
        {engagementStep === 2 && (
          <div className="space-y-6">
            {/* Contacts */}
            <div>
              <label className="text-body-small text-muted block mb-2">Contacts</label>
              <div className="space-y-3">
                {contacts.map((contact, index) => (
                  <div key={index} className="p-3 bg-panel rounded-sm space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={contact.name}
                        onChange={(e) => updateContact(index, "name", e.target.value)}
                        placeholder="Name"
                        className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                      />
                      <input
                        type="email"
                        value={contact.email}
                        onChange={(e) => updateContact(index, "email", e.target.value)}
                        placeholder="Email"
                        className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={contact.role}
                        onChange={(e) => updateContact(index, "role", e.target.value)}
                        className="flex-1 h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                      >
                        {Object.entries(contactRoleLabel).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                      <label className="flex items-center gap-2 text-body-small text-muted">
                        <input
                          type="checkbox"
                          checked={contact.invite}
                          onChange={(e) => updateContact(index, "invite", e.target.checked)}
                          className="rounded"
                        />
                        Invite as client user
                      </label>
                      {contacts.length > 1 && (
                        <button
                          onClick={() => removeContact(index)}
                          className="text-muted hover:text-ember-text"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={addContact}
                className="mt-2 text-body-small text-ember-text hover:underline"
              >
                + Add contact
              </button>
            </div>

            {/* Contract */}
            <div>
              <label className="text-body-small text-muted block mb-2">Contract</label>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as typeof contractType)}
                    className="h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="fixed_fee">Fixed fee</option>
                    <option value="retainer">Retainer</option>
                    <option value="time_and_materials">Time & materials</option>
                    <option value="usage_only">Usage only</option>
                  </select>
                  <input
                    type="text"
                    value={contractReference}
                    onChange={(e) => setContractReference(e.target.value)}
                    placeholder="Reference (e.g., SOW-2026-014)"
                    className="h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    value={contractValue}
                    onChange={(e) => setContractValue(e.target.value)}
                    placeholder="Value"
                    className="h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                  />
                  <select
                    value={contractCurrency}
                    onChange={(e) => setContractCurrency(e.target.value)}
                    className="h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                  <input
                    type="date"
                    value={contractRenewal}
                    onChange={(e) => setContractRenewal(e.target.value)}
                    className="h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <ModalFooter onCancel={() => setShowNewEngagement(false)}>
          {engagementStep > 1 && (
            <Button variant="secondary" onClick={() => setEngagementStep(engagementStep - 1)}>
              Back
            </Button>
          )}
          {engagementStep < 2 ? (
            <Button
              variant="primary"
              onClick={() => setEngagementStep(2)}
              disabled={!engagementName}
            >
              Continue
            </Button>
          ) : (
            <Button variant="ember" onClick={handleCreateEngagement}>
              Create engagement
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
