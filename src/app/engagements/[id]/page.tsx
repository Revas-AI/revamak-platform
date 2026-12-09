"use client";

import { useState, Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Plus, ChevronRight, Check, X, Eye, EyeOff, MoreVertical,
  FileText, Clock, Server, ClipboardList, Activity, AlertTriangle, Loader2,
  DollarSign, Lock, Trash2, Download
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  Card, SectionHeader, Badge, Button, DataTable, ListRow, ListRowGroup,
  Modal, ModalFooter, SegmentedControl, Toggle
} from "@/components/ui";
import {
  engagements, northwindCriteria, northwindCriteriaResults, northwindHandover,
  northwindSla, northwindSlaReport, engagementActivity, playbooks,
  timeEntries, northwindStatementNov, engagementFees, engagementRates,
  type Engagement, type EngagementStage, type SuccessCriterion, type CriterionResult,
  type HandoverItem, type TimeEntry, type Statement, type Fee, type RateCardRole
} from "@/lib/mock";

function EngagementDetailLoading() {
  return (
    <AppShell section="FDE · ENGAGEMENTS" title="Loading...">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-6 w-32 bg-panel rounded animate-pulse" />
          <div className="h-6 w-20 bg-panel rounded animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 w-24 bg-panel rounded-full animate-pulse" />
          ))}
        </div>
        <div className="h-10 w-full bg-panel rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="h-6 w-20 bg-panel rounded animate-pulse mb-4" />
            <div className="h-20 bg-panel rounded animate-pulse" />
          </Card>
          <Card>
            <div className="h-6 w-24 bg-panel rounded animate-pulse mb-4" />
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-panel rounded animate-pulse" />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

type TabValue = "overview" | "criteria" | "reports" | "time" | "environments" | "handover" | "activity";

const stages: EngagementStage[] = ["discovery", "pilot", "production", "handover", "closed"];

const stageLabel: Record<EngagementStage, string> = {
  discovery: "Discovery",
  pilot: "Pilot",
  production: "Production",
  handover: "Handover",
  closed: "Closed",
  paused: "Paused",
  lost: "Lost",
};

const stageTone: Record<EngagementStage, "healthy" | "neutral" | "alert" | "promoted"> = {
  discovery: "neutral",
  pilot: "neutral",
  production: "healthy",
  handover: "neutral",
  closed: "neutral",
  paused: "neutral",
  lost: "alert",
};

const nextStage: Partial<Record<EngagementStage, EngagementStage>> = {
  discovery: "pilot",
  pilot: "production",
  production: "handover",
  handover: "closed",
};

function EngagementDetailContent() {
  const params = useParams();
  const router = useRouter();
  const engagementId = params.id as string;

  const engagement = engagements.find(e => e.id === engagementId) || engagements[0];
  const criteria = engagement.id === "eng_northwind_triage" ? northwindCriteria : [];
  const criteriaResults = engagement.id === "eng_northwind_triage" ? northwindCriteriaResults : [];
  const handoverItems = engagement.id === "eng_northwind_triage" ? northwindHandover : [];
  const sla = engagement.stage === "production" || engagement.stage === "handover" ? northwindSla : null;
  const slaReport = sla ? northwindSlaReport : [];

  const [activeTab, setActiveTab] = useState<TabValue>("overview");
  const [showAdvance, setShowAdvance] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Handover state
  const [items, setItems] = useState<HandoverItem[]>(handoverItems);
  const [showWaiveModal, setShowWaiveModal] = useState(false);
  const [waivingItem, setWaivingItem] = useState<HandoverItem | null>(null);
  const [waiveReason, setWaiveReason] = useState("");

  // Edit criteria state
  const [showEditCriteria, setShowEditCriteria] = useState(false);

  // Re-evaluate state
  const [showReEvaluate, setShowReEvaluate] = useState(false);
  const [isReEvaluating, setIsReEvaluating] = useState(false);
  const [reEvaluateComplete, setReEvaluateComplete] = useState(false);

  // New report state
  const [showNewReport, setShowNewReport] = useState(false);
  const [reportKind, setReportKind] = useState<"pilot" | "monthly_review" | "incident_update" | "post_incident" | "security_pack" | "handover">("monthly_review");

  // New environment state
  const [showNewEnvironment, setShowNewEnvironment] = useState(false);
  const [envName, setEnvName] = useState("");
  const [envKind, setEnvKind] = useState<"client_cloud" | "air_gapped">("client_cloud");

  // Add handover item state
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemOwner, setNewItemOwner] = useState("");
  const [newItemDue, setNewItemDue] = useState("");

  // Time & billing state
  type TimeSubTab = "time" | "fees" | "statements" | "rates";
  const [timeSubTab, setTimeSubTab] = useState<TimeSubTab>("time");
  const [localTimeEntries, setLocalTimeEntries] = useState<TimeEntry[]>(
    timeEntries.filter(e => e.engagementId === engagementId)
  );
  const [showLogEntry, setShowLogEntry] = useState(false);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [logDuration, setLogDuration] = useState("");
  const [logRole, setLogRole] = useState("fde");
  const [logDescription, setLogDescription] = useState("");
  const [logBillable, setLogBillable] = useState(true);
  const [showAddFee, setShowAddFee] = useState(false);
  const [newFeeKind, setNewFeeKind] = useState<"setup" | "retainer" | "milestone">("milestone");
  const [newFeeLabel, setNewFeeLabel] = useState("");
  const [newFeeAmount, setNewFeeAmount] = useState("");
  const [selectedStatementMonth, setSelectedStatementMonth] = useState("2026-11");

  // Client-side date for relative time calculations
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const getResultForCriterion = (criterionId: string): CriterionResult | undefined => {
    return criteriaResults.find(r => r.criterionId === criterionId);
  };

  const getCriterionStatusTone = (status: "met" | "not_met" | "no_data") => {
    if (status === "met") return "healthy";
    if (status === "not_met") return "alert";
    return "neutral";
  };

  const metCriteria = criteriaResults.filter(r => r.status === "met").length;
  const totalCriteria = criteria.length;

  const currentStageIndex = stages.indexOf(engagement.stage as EngagementStage);
  const canAdvance = nextStage[engagement.stage] !== undefined;

  const blockers = engagement.id === "eng_kente_faq"
    ? ["Pilot report not signed off by the client", "1 success criterion not met: Wrong answers ≤ 1 % (currently 1.4 %)"]
    : [];

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatMoney = (micros: number) => {
    return `$${(micros / 1_000_000).toLocaleString()}`;
  };

  // Parse duration string like "1h30m", "2h", "45m", "1.5" to minutes
  const parseDuration = (input: string): number => {
    const trimmed = input.trim().toLowerCase();

    // Handle decimal hours like "1.5"
    const decimalMatch = trimmed.match(/^(\d+\.?\d*)$/);
    if (decimalMatch) {
      return Math.round(parseFloat(decimalMatch[1]) * 60);
    }

    // Handle "1h30m", "2h", "45m" formats
    let totalMinutes = 0;
    const hourMatch = trimmed.match(/(\d+)h/);
    const minMatch = trimmed.match(/(\d+)m/);

    if (hourMatch) {
      totalMinutes += parseInt(hourMatch[1]) * 60;
    }
    if (minMatch) {
      totalMinutes += parseInt(minMatch[1]);
    }

    return totalMinutes;
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h`;
    return `${mins}m`;
  };

  const roleLabel: Record<string, string> = {
    lead_fde: "Lead FDE",
    fde: "FDE",
    engineer: "Engineer",
  };

  const handleLogTime = () => {
    const minutes = parseDuration(logDuration);
    if (minutes <= 0) return;

    const newEntry: TimeEntry = {
      id: `te_${Date.now()}`,
      engagementId,
      userId: "usr_ama",
      userName: "Ama Owusu",
      date: new Date(logDate).toISOString(),
      minutes,
      role: logRole,
      description: logDescription,
      billable: logBillable,
      locked: false,
      outsideAssignment: false,
    };

    setLocalTimeEntries([newEntry, ...localTimeEntries]);
    setLogDuration("");
    setLogDescription("");
    setLogBillable(true);
  };

  const totalBillableMinutes = localTimeEntries.filter(e => e.billable).reduce((sum, e) => sum + e.minutes, 0);
  const totalMinutes = localTimeEntries.reduce((sum, e) => sum + e.minutes, 0);

  const handleUpdateItemState = (itemId: string, state: "open" | "done" | "waived") => {
    if (state === "waived") {
      const item = items.find(i => i.id === itemId);
      if (item) {
        setWaivingItem(item);
        setWaiveReason("");
        setShowWaiveModal(true);
      }
    } else {
      setItems(items.map(i => i.id === itemId ? { ...i, state } : i));
    }
  };

  const handleConfirmWaive = () => {
    if (waivingItem && waiveReason) {
      setItems(items.map(i => i.id === waivingItem.id ? { ...i, state: "waived", note: waiveReason } : i));
      setShowWaiveModal(false);
      setWaivingItem(null);
    }
  };

  const handleReEvaluate = async () => {
    setIsReEvaluating(true);
    setReEvaluateComplete(false);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsReEvaluating(false);
    setReEvaluateComplete(true);
  };

  const handleCreateReport = () => {
    console.log("Creating report:", reportKind);
    setShowNewReport(false);
    router.push(`/engagements/${engagementId}/reports/new?kind=${reportKind}`);
  };

  const handleCreateEnvironment = () => {
    console.log("Creating environment:", { name: envName, kind: envKind });
    setShowNewEnvironment(false);
    setEnvName("");
  };

  const handleAddHandoverItem = () => {
    const newItem: HandoverItem = {
      id: `ho_${Date.now()}`,
      title: newItemTitle,
      ownerUserId: newItemOwner,
      ownerName: newItemOwner === "usr_ama" ? "Ama Owusu" : "Kofi Mensah",
      due: newItemDue || undefined,
      state: "open",
      note: "",
      defaultItem: false,
    };
    setItems([...items, newItem]);
    setShowAddItem(false);
    setNewItemTitle("");
    setNewItemOwner("");
    setNewItemDue("");
  };

  const tabs: { value: TabValue; label: string; icon: React.ElementType }[] = [
    { value: "overview", label: "Overview", icon: FileText },
    { value: "criteria", label: "Criteria", icon: Check },
    { value: "reports", label: "Reports", icon: FileText },
    { value: "time", label: "Time & billing", icon: Clock },
    { value: "environments", label: "Environments", icon: Server },
    { value: "handover", label: "Handover", icon: ClipboardList },
    { value: "activity", label: "Activity", icon: Activity },
  ];

  return (
    <AppShell
      section="FDE · ENGAGEMENTS"
      title={engagement.name}
      action={canAdvance ? {
        label: `Advance to ${stageLabel[nextStage[engagement.stage]!]}`,
        onClick: () => setShowAdvance(true),
      } : undefined}
    >
      <div className="space-y-6">
        {/* Header info */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <a href={`/clients/${engagement.clientWorkspaceId}`} className="text-body text-ember-text hover:underline">
              {engagement.clientName}
            </a>
            <Badge tone={stageTone[engagement.stage]}>{stageLabel[engagement.stage]}</Badge>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-panel flex items-center justify-center text-body-small text-muted">
                {engagement.leadName.charAt(0)}
              </div>
              <span className="text-body text-muted">{engagement.leadName}</span>
            </div>
          </div>
          <div className="sm:ml-auto relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-sm hover:bg-panel text-muted"
            >
              <MoreVertical size={16} />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-line rounded-sm shadow-lg z-10">
                <button className="w-full px-4 py-2 text-left text-body text-ink hover:bg-panel">Edit</button>
                <button className="w-full px-4 py-2 text-left text-body text-ink hover:bg-panel">Apply playbook</button>
                <div className="border-t border-line" />
                <button className="w-full px-4 py-2 text-left text-body text-muted hover:bg-panel">Pause</button>
                <button className="w-full px-4 py-2 text-left text-body text-ember-text hover:bg-panel">Mark lost</button>
              </div>
            )}
          </div>
        </div>

        {/* Stage stepper */}
        <div className="hidden sm:flex items-center gap-2">
          {stages.map((stage, index) => {
            const isCurrent = stage === engagement.stage;
            const isPast = index < currentStageIndex;
            return (
              <div key={stage} className="flex items-center">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-body-small font-medium ${
                  isCurrent ? "bg-ember text-white" : isPast ? "bg-ink text-on-night" : "bg-panel text-muted"
                }`}>
                  {isPast && <Check size={14} />}
                  {stageLabel[stage]}
                </div>
                {index < stages.length - 1 && (
                  <ChevronRight size={16} className="mx-1 text-muted" />
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile stage indicator */}
        <div className="sm:hidden">
          <p className="text-body-small text-muted">Stage {currentStageIndex + 1} of {stages.length}</p>
          <div className="flex gap-1 mt-1">
            {stages.map((_, index) => (
              <div
                key={index}
                className={`flex-1 h-1 rounded-full ${
                  index <= currentStageIndex ? "bg-ember" : "bg-panel"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="hidden md:block">
          <SegmentedControl
            options={tabs.map(t => ({ value: t.value, label: t.label }))}
            value={activeTab}
            onChange={setActiveTab}
          />
        </div>
        <div className="md:hidden">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as TabValue)}
            className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
          >
            {tabs.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Tab content */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <SectionHeader title="Goal" />
              <p className="text-body text-ink">{engagement.goal}</p>
            </Card>

            <Card>
              <SectionHeader title="Contacts" />
              <div className="space-y-2">
                {engagement.contacts.map((contact, index) => (
                  <div key={index} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-body text-ink">{contact.name}</p>
                      <p className="text-body-small text-muted">{contact.email}</p>
                    </div>
                    <Badge tone="neutral">{contact.role.replace("_", " ")}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            {engagement.contract && (
              <Card>
                <SectionHeader title="Contract" />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-body text-muted">Type</span>
                    <span className="text-body text-ink">{engagement.contract.type.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body text-muted">Value</span>
                    <span className="text-body-strong text-ink">{formatMoney(engagement.contract.valueMicros)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body text-muted">Reference</span>
                    <span className="text-body text-ink">{engagement.contract.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body text-muted">Renewal</span>
                    <span className="text-body text-ink">{new Date(engagement.contract.renewalDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </Card>
            )}

            {sla && (
              <Card>
                <SectionHeader title="SLA attainment" subtitle="This month" />
                <div className="space-y-2">
                  {slaReport.map((item, index) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                      <div>
                        <p className="text-body text-ink">{item.target.replace("_", " ")}</p>
                        <p className="text-body-small text-muted">Target: {item.objective}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-body text-ink">{item.attained}</span>
                        {item.met ? (
                          <Check size={16} className="text-healthy" />
                        ) : (
                          <X size={16} className="text-ember-text" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {!sla && engagement.stage === "production" && (
              <Card className="bg-panel">
                <SectionHeader title="SLA" />
                <p className="text-body text-muted mb-4">No SLA yet. Set one before handover.</p>
                <Button variant="primary">Set SLA</Button>
              </Card>
            )}
          </div>
        )}

        {activeTab === "criteria" && (
          <Card>
            <SectionHeader
              title="Success criteria"
              subtitle={`${metCriteria} of ${totalCriteria} met`}
              trailing={<Button variant="secondary" onClick={() => setShowEditCriteria(true)}>Edit criteria</Button>}
            />

            {criteria.length === 0 ? (
              <p className="text-body text-muted">No criteria defined yet.</p>
            ) : (
              <div className="hidden md:block">
                <DataTable
                  columns={[
                    { key: "label", header: "Criterion", className: "w-1/3" },
                    {
                      key: "value",
                      header: "Current",
                      render: (item) => {
                        const result = getResultForCriterion(item.id);
                        return result ? result.displayValue : "—";
                      },
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => {
                        const result = getResultForCriterion(item.id);
                        if (!result) return <Badge tone="neutral">No data</Badge>;
                        return (
                          <Badge tone={getCriterionStatusTone(result.status)}>
                            {result.status === "met" ? "Met" : result.status === "not_met" ? "Not met" : "No data"}
                          </Badge>
                        );
                      },
                    },
                    {
                      key: "evidence",
                      header: "Evidence",
                      render: (item) => {
                        const result = getResultForCriterion(item.id);
                        if (!result?.evidenceUrl) return "—";
                        return (
                          <a href={result.evidenceUrl} className="text-ember-text hover:underline">
                            View
                          </a>
                        );
                      },
                    },
                    {
                      key: "clientVisible",
                      header: "Client",
                      render: (item) => (
                        <span className="text-muted">
                          {item.clientVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                        </span>
                      ),
                    },
                    {
                      key: "evaluatedAt",
                      header: "Evaluated",
                      render: (item) => {
                        const result = getResultForCriterion(item.id);
                        return result ? formatRelativeTime(result.evaluatedAt) : "—";
                      },
                    },
                  ]}
                  data={criteria}
                  keyField="id"
                />
              </div>
            )}

            <div className="md:hidden">
              <ListRowGroup>
                {criteria.map(criterion => {
                  const result = getResultForCriterion(criterion.id);
                  return (
                    <ListRow
                      key={criterion.id}
                      title={criterion.label}
                      meta={result ? result.displayValue : "—"}
                      trailing={
                        <Badge tone={result ? getCriterionStatusTone(result.status) : "neutral"}>
                          {result?.status === "met" ? "Met" : result?.status === "not_met" ? "Not met" : "No data"}
                        </Badge>
                      }
                    />
                  );
                })}
              </ListRowGroup>
            </div>

            <div className="mt-4">
              <Button variant="secondary" onClick={() => setShowReEvaluate(true)}>Re-evaluate</Button>
            </div>
          </Card>
        )}

        {activeTab === "reports" && (
          <Card>
            <SectionHeader
              title="Reports"
              trailing={<Button variant="primary" icon={Plus} onClick={() => setShowNewReport(true)}>New report</Button>}
            />
            <p className="text-body text-muted">No reports yet.</p>
          </Card>
        )}

        {activeTab === "time" && (
          <div className="space-y-6">
            {/* Sub-tabs */}
            <div className="flex gap-1 p-1 bg-panel rounded-sm w-fit">
              {(["time", "fees", "statements", "rates"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTimeSubTab(tab)}
                  className={`px-4 py-2 text-body-small font-medium rounded-sm transition-colors ${
                    timeSubTab === tab
                      ? "bg-card text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Time sub-tab */}
            {timeSubTab === "time" && (
              <Card>
                <SectionHeader title="Time entries" />

                {/* Quick log row */}
                <div className="p-4 bg-panel rounded-sm mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                    <input
                      type="date"
                      value={logDate}
                      onChange={(e) => setLogDate(e.target.value)}
                      className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                    <input
                      type="text"
                      value={logDuration}
                      onChange={(e) => setLogDuration(e.target.value)}
                      placeholder="Duration (2h, 45m, 1h30m)"
                      onKeyDown={(e) => e.key === "Enter" && handleLogTime()}
                      className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                    />
                    <select
                      value={logRole}
                      onChange={(e) => setLogRole(e.target.value)}
                      className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    >
                      <option value="lead_fde">Lead FDE</option>
                      <option value="fde">FDE</option>
                      <option value="engineer">Engineer</option>
                    </select>
                    <input
                      type="text"
                      value={logDescription}
                      onChange={(e) => setLogDescription(e.target.value)}
                      placeholder="Description"
                      onKeyDown={(e) => e.key === "Enter" && handleLogTime()}
                      className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted md:col-span-2"
                    />
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={logBillable}
                          onChange={(e) => setLogBillable(e.target.checked)}
                          className="w-4 h-4 rounded border-line"
                        />
                        <span className="text-body-small text-muted">Billable</span>
                      </label>
                      <Button variant="primary" size="small" onClick={handleLogTime}>
                        Log
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Totals */}
                <div className="flex items-center gap-4 mb-4 text-body-small text-muted">
                  <span>{(totalBillableMinutes / 60).toFixed(1)} h billable</span>
                  <span>·</span>
                  <span>{(totalMinutes / 60).toFixed(1)} h total</span>
                </div>

                {/* Time entries table */}
                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      {
                        key: "date",
                        header: "Date",
                        render: (item) => new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                      },
                      { key: "userName", header: "Person" },
                      {
                        key: "duration",
                        header: "Duration",
                        render: (item) => formatDuration(item.minutes),
                      },
                      {
                        key: "role",
                        header: "Role",
                        render: (item) => roleLabel[item.role] || item.role,
                      },
                      { key: "description", header: "Description", className: "w-1/3" },
                      {
                        key: "billable",
                        header: "Billable",
                        render: (item) => item.billable ? <Check size={14} className="text-healthy" /> : null,
                      },
                      {
                        key: "actions",
                        header: "",
                        render: (item) => (
                          <div className="flex items-center gap-2">
                            {item.outsideAssignment && (
                              <span className="text-body-small text-ember-text flex items-center gap-1">
                                <AlertTriangle size={12} />
                                Outside assignment
                              </span>
                            )}
                            {item.locked ? (
                              <span title="Included in sent statement">
                                <Lock size={14} className="text-muted" />
                              </span>
                            ) : (
                              <button className="text-muted hover:text-ember-text">
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ),
                      },
                    ]}
                    data={localTimeEntries}
                    keyField="id"
                  />
                </div>

                {/* Mobile list */}
                <div className="md:hidden">
                  <ListRowGroup>
                    {localTimeEntries.map(entry => (
                      <ListRow
                        key={entry.id}
                        title={entry.description}
                        meta={`${entry.userName} · ${formatDuration(entry.minutes)} · ${new Date(entry.date).toLocaleDateString()}`}
                        trailing={
                          <div className="flex items-center gap-2">
                            {entry.billable && <Check size={14} className="text-healthy" />}
                            {entry.locked && <Lock size={14} className="text-muted" />}
                          </div>
                        }
                      />
                    ))}
                  </ListRowGroup>
                </div>

                <p className="text-body-small text-muted mt-4 font-mono">
                  revamak time log 2h "Pilot report"
                </p>
              </Card>
            )}

            {/* Fees sub-tab */}
            {timeSubTab === "fees" && (
              <Card>
                <SectionHeader
                  title="Fees"
                  trailing={<Button variant="secondary" icon={Plus} onClick={() => setShowAddFee(true)}>Add fee</Button>}
                />

                <div className="space-y-3">
                  {engagementFees.filter(f => f.engagementId === engagementId).map(fee => (
                    <div key={fee.id} className="flex items-center justify-between p-4 bg-panel rounded-sm">
                      <div>
                        <p className="text-body-strong text-ink">{fee.label}</p>
                        <p className="text-body-small text-muted">
                          {fee.kind.charAt(0).toUpperCase() + fee.kind.slice(1)}
                          {fee.kind === "retainer" && fee.startMonth && fee.endMonth && ` · ${fee.startMonth} to ${fee.endMonth}`}
                          {fee.kind === "milestone" && " · Charged when the engagement moves to Production"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-body-strong text-ink">{formatMoney(fee.amountMicros)}</span>
                        <Badge tone={fee.charged ? "healthy" : "neutral"}>
                          {fee.charged ? "Charged" : "Pending"}
                        </Badge>
                      </div>
                    </div>
                  ))}

                  {engagementFees.filter(f => f.engagementId === engagementId).length === 0 && (
                    <p className="text-body text-muted">No fees configured.</p>
                  )}
                </div>
              </Card>
            )}

            {/* Statements sub-tab */}
            {timeSubTab === "statements" && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <label className="text-body-small text-muted">Month</label>
                  <select
                    value={selectedStatementMonth}
                    onChange={(e) => setSelectedStatementMonth(e.target.value)}
                    className="h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="2026-11">November 2026</option>
                    <option value="2026-10">October 2026</option>
                    <option value="2026-09">September 2026</option>
                  </select>
                </div>

                {/* Statement card */}
                <Card className="bg-paper border-2 border-line">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-heading-section text-ink">{northwindStatementNov.clientName}</h3>
                      <p className="text-body text-muted">{northwindStatementNov.month} · {northwindStatementNov.currency}</p>
                    </div>
                    <Badge
                      tone={
                        northwindStatementNov.state === "paid" ? "healthy" :
                        northwindStatementNov.state === "sent" ? "neutral" : "promoted"
                      }
                    >
                      {northwindStatementNov.state.charAt(0).toUpperCase() + northwindStatementNov.state.slice(1)}
                    </Badge>
                  </div>

                  {/* Statement lines grouped */}
                  <div className="space-y-6">
                    {/* Usage section */}
                    {northwindStatementNov.lines.filter(l => l.kind === "usage").length > 0 && (
                      <div>
                        <h4 className="text-body-small text-muted mb-2">Usage</h4>
                        <div className="space-y-1">
                          {northwindStatementNov.lines.filter(l => l.kind === "usage").map((line, i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                              <span className="text-body text-ink">{line.label}</span>
                              <span className="text-body text-ink">{formatMoney(line.amountMicros)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Time section */}
                    {northwindStatementNov.lines.filter(l => l.kind === "time").length > 0 && (
                      <div>
                        <h4 className="text-body-small text-muted mb-2">Time</h4>
                        <div className="space-y-1">
                          {northwindStatementNov.lines.filter(l => l.kind === "time").map((line, i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                              <div>
                                <span className="text-body text-ink">{line.label}</span>
                                <span className="text-body-small text-muted ml-2">
                                  {line.quantity} h × {formatMoney(line.unitPriceMicros || 0)}
                                </span>
                              </div>
                              <span className="text-body text-ink">{formatMoney(line.amountMicros)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Fees section */}
                    {northwindStatementNov.lines.filter(l => l.kind === "fee").length > 0 && (
                      <div>
                        <h4 className="text-body-small text-muted mb-2">Fees</h4>
                        <div className="space-y-1">
                          {northwindStatementNov.lines.filter(l => l.kind === "fee").map((line, i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                              <span className="text-body text-ink">{line.label}</span>
                              <span className="text-body text-ink">{formatMoney(line.amountMicros)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Totals */}
                  <div className="mt-6 pt-4 border-t-2 border-line space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-body text-muted">Subtotal</span>
                      <span className="text-body text-ink">{formatMoney(northwindStatementNov.subtotalMicros)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-body text-muted">Tax ({(northwindStatementNov.taxBp / 100).toFixed(1)}%)</span>
                      <span className="text-body text-ink">{formatMoney(northwindStatementNov.taxMicros)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-line">
                      <span className="text-body-strong text-ink">Total</span>
                      <span className="text-body-strong text-ink">{formatMoney(northwindStatementNov.totalMicros)}</span>
                    </div>
                  </div>

                  {northwindStatementNov.state === "draft" && (
                    <div className="mt-4 p-3 bg-promoted-tint border border-promoted rounded-sm text-body-small text-ink">
                      Draft generated on {new Date(northwindStatementNov.generatedAt).toLocaleDateString()}. Check it before sending.
                    </div>
                  )}
                </Card>

                {/* Statement actions */}
                <div className="flex items-center gap-3">
                  {northwindStatementNov.state === "draft" && (
                    <Button variant="primary">Mark as sent</Button>
                  )}
                  {northwindStatementNov.state === "sent" && (
                    <Button variant="primary">Mark as paid</Button>
                  )}
                  <Button variant="secondary" icon={Plus}>Add adjustment</Button>
                  <Button variant="secondary" icon={Download}>Export</Button>
                </div>
              </div>
            )}

            {/* Rates sub-tab */}
            {timeSubTab === "rates" && (
              <Card>
                <SectionHeader
                  title="Rate card"
                  trailing={<Button variant="secondary" icon={Plus}>Add role</Button>}
                />

                <div className="mb-4">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-line" />
                    <span className="text-body text-ink">Use workspace defaults</span>
                  </label>
                </div>

                <div className="hidden md:block">
                  <DataTable
                    columns={[
                      { key: "label", header: "Role" },
                      {
                        key: "rate",
                        header: "Hourly rate",
                        render: (item) => `${formatMoney(item.hourlyRateMicros)}/hr`,
                      },
                      { key: "currency", header: "Currency" },
                    ]}
                    data={engagementRates}
                    keyField="role"
                  />
                </div>

                <div className="md:hidden">
                  <ListRowGroup>
                    {engagementRates.map(rate => (
                      <ListRow
                        key={rate.role}
                        title={rate.label}
                        meta={rate.currency}
                        trailing={
                          <span className="text-body-strong text-ink">{formatMoney(rate.hourlyRateMicros)}/hr</span>
                        }
                      />
                    ))}
                  </ListRowGroup>
                </div>
              </Card>
            )}
          </div>
        )}

        {activeTab === "environments" && (
          <Card>
            <SectionHeader
              title="Client environments"
              trailing={<Button variant="primary" icon={Plus} onClick={() => setShowNewEnvironment(true)}>New environment</Button>}
            />
            <p className="text-body text-muted">No environments configured.</p>
          </Card>
        )}

        {activeTab === "handover" && (
          <div className="space-y-6">
            <Card>
              <SectionHeader
                title="Handover checklist"
                trailing={<Button variant="secondary" icon={Plus} onClick={() => setShowAddItem(true)}>Add item</Button>}
              />

              {items.length === 0 ? (
                <p className="text-body text-muted">No handover items yet.</p>
              ) : (
                <div className="space-y-2">
                  {items.map(item => {
                    const isOverdue = now && item.due && new Date(item.due) < now && item.state === "open";
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-4 p-3 rounded-sm border ${
                          item.state === "done" ? "bg-healthy-tint border-healthy" :
                          item.state === "waived" ? "bg-panel border-line" :
                          isOverdue ? "border-l-4 border-l-ember border-line" : "border-line"
                        }`}
                      >
                        <div className="flex-1">
                          <p className={`text-body ${item.state === "waived" ? "text-muted line-through" : "text-ink"}`}>
                            {item.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-body-small text-muted">{item.ownerName}</span>
                            {item.due && (
                              <span className={`text-body-small ${isOverdue ? "text-ember-text" : "text-muted"}`}>
                                Due {new Date(item.due).toLocaleDateString()}
                              </span>
                            )}
                            {item.note && (
                              <span className="text-body-small text-muted italic">"{item.note}"</span>
                            )}
                          </div>
                        </div>
                        <select
                          value={item.state}
                          onChange={(e) => handleUpdateItemState(item.id, e.target.value as "open" | "done" | "waived")}
                          className="h-8 px-2 bg-card border border-line rounded-sm text-body-small text-ink"
                        >
                          <option value="open">Open</option>
                          <option value="done">Done</option>
                          <option value="waived">Waived</option>
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {engagement.stage === "handover" && (
              <Card variant="alert">
                <SectionHeader title="Transfer client workspace" />
                <p className="text-body text-muted mb-4">
                  The client becomes the owner of their workspace. Your access drops to the role you choose.
                  Rebill stops at the end of the day, and the client starts their own subscription.
                </p>
                <Button variant="ember">Transfer workspace</Button>
              </Card>
            )}
          </div>
        )}

        {activeTab === "activity" && (
          <Card>
            <SectionHeader title="Activity" />
            <div className="space-y-4">
              {engagementActivity.map((item, index) => (
                <div key={index} className="flex gap-4 pb-4 border-b border-line last:border-0">
                  <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center text-muted flex-shrink-0">
                    <Activity size={14} />
                  </div>
                  <div>
                    <p className="text-body text-ink">{item.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-body-small text-muted">{item.actorName}</span>
                      <span className="text-body-small text-muted">·</span>
                      <span className="text-body-small text-muted">{formatRelativeTime(item.at)}</span>
                      {item.link && (
                        <a href={item.link} className="text-body-small text-ember-text hover:underline">
                          View
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Advance Modal */}
      <Modal
        open={showAdvance}
        onClose={() => setShowAdvance(false)}
        title={`Advance to ${nextStage[engagement.stage] ? stageLabel[nextStage[engagement.stage]!] : ""}`}
      >
        <div className="space-y-4">
          {blockers.length > 0 ? (
            <>
              <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-3">
                <AlertTriangle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-body-strong text-ember-text">Cannot advance yet</p>
                  <p className="text-body-small text-ink mt-1">The following items must be resolved:</p>
                </div>
              </div>
              <ul className="space-y-2">
                {blockers.map((blocker, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <X size={16} className="text-ember-text flex-shrink-0 mt-0.5" />
                    <span className="text-body text-ink">{blocker}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-healthy">
                <Check size={16} />
                <span className="text-body">All criteria met</span>
              </div>
              <div className="flex items-center gap-2 text-healthy">
                <Check size={16} />
                <span className="text-body">No pending blockers</span>
              </div>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowAdvance(false)}>
          <Button
            variant="ember"
            disabled={blockers.length > 0}
            onClick={() => {
              console.log("Advancing to", nextStage[engagement.stage]);
              setShowAdvance(false);
            }}
          >
            Advance to {nextStage[engagement.stage] ? stageLabel[nextStage[engagement.stage]!] : ""}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Waive Item Modal */}
      <Modal
        open={showWaiveModal}
        onClose={() => setShowWaiveModal(false)}
        title="Waive handover item"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Waive <strong>{waivingItem?.title}</strong>? Please provide a reason.
          </p>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason</label>
            <textarea
              value={waiveReason}
              onChange={(e) => setWaiveReason(e.target.value)}
              placeholder="Why is this item being waived?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowWaiveModal(false)}>
          <Button
            variant="primary"
            onClick={handleConfirmWaive}
            disabled={!waiveReason}
          >
            Waive item
          </Button>
        </ModalFooter>
      </Modal>

      {/* Edit Criteria Modal */}
      <Modal
        open={showEditCriteria}
        onClose={() => setShowEditCriteria(false)}
        title="Edit success criteria"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Define what success looks like for this engagement. Each criterion is evaluated against live metrics or benchmark results.
          </p>

          <div className="space-y-3">
            {criteria.map((criterion, index) => (
              <div key={criterion.id} className="p-3 bg-panel rounded-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <input
                      type="text"
                      defaultValue={criterion.label}
                      className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                    <div className="flex gap-2 mt-2">
                      <select className="h-9 px-2 bg-card border border-line rounded-sm text-body-small text-ink">
                        <option value="live">Live metrics</option>
                        <option value="benchmark">Benchmark</option>
                      </select>
                      <select className="h-9 px-2 bg-card border border-line rounded-sm text-body-small text-ink">
                        <option value="lte">≤</option>
                        <option value="gte">≥</option>
                      </select>
                      <input
                        type="text"
                        defaultValue={criterion.target}
                        className="w-24 h-9 px-2 bg-card border border-line rounded-sm text-body-small text-ink"
                      />
                    </div>
                  </div>
                  <button className="ml-2 text-muted hover:text-ember-text">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button className="text-body-small text-ember-text hover:underline">
            + Add criterion
          </button>
        </div>

        <ModalFooter onCancel={() => setShowEditCriteria(false)}>
          <Button variant="primary" onClick={() => setShowEditCriteria(false)}>
            Save criteria
          </Button>
        </ModalFooter>
      </Modal>

      {/* Re-evaluate Modal */}
      <Modal
        open={showReEvaluate}
        onClose={() => {
          setShowReEvaluate(false);
          setReEvaluateComplete(false);
        }}
        title="Re-evaluate criteria"
      >
        <div className="space-y-4">
          {!isReEvaluating && !reEvaluateComplete && (
            <>
              <p className="text-body text-muted">
                Re-evaluate all success criteria against the latest data. This will update current values and status.
              </p>
              <div className="p-3 bg-panel rounded-sm">
                <p className="text-body-small text-muted">Criteria to evaluate</p>
                <p className="text-body-strong text-ink">{criteria.length} criteria</p>
              </div>
            </>
          )}

          {isReEvaluating && (
            <div className="py-8 text-center">
              <div className="w-8 h-8 border-2 border-ember border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-body-strong text-ink">Evaluating criteria...</p>
              <p className="text-body-small text-muted mt-1">Fetching latest metrics and running benchmarks</p>
            </div>
          )}

          {reEvaluateComplete && (
            <div className="py-4 text-center">
              <div className="w-12 h-12 rounded-full bg-healthy mx-auto mb-4 flex items-center justify-center">
                <Check size={24} className="text-white" />
              </div>
              <p className="text-body-strong text-ink">Evaluation complete</p>
              <p className="text-body-small text-muted mt-1">{metCriteria} of {totalCriteria} criteria met</p>
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => {
          setShowReEvaluate(false);
          setReEvaluateComplete(false);
        }}>
          {!isReEvaluating && !reEvaluateComplete && (
            <Button variant="primary" onClick={handleReEvaluate}>
              Re-evaluate
            </Button>
          )}
          {reEvaluateComplete && (
            <Button variant="primary" onClick={() => {
              setShowReEvaluate(false);
              setReEvaluateComplete(false);
            }}>
              Done
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* New Report Modal */}
      <Modal
        open={showNewReport}
        onClose={() => setShowNewReport(false)}
        title="New report"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Choose the type of report to create for this engagement.
          </p>

          <div className="space-y-2">
            {[
              { value: "pilot", label: "Pilot report", description: "Summarize pilot results and recommendation" },
              { value: "monthly_review", label: "Monthly review", description: "Regular progress update for the client" },
              { value: "incident_update", label: "Incident update", description: "Update on an ongoing incident" },
              { value: "post_incident", label: "Post-incident review", description: "Root cause analysis and lessons learned" },
              { value: "security_pack", label: "Security pack", description: "Security documentation for client compliance" },
              { value: "handover", label: "Handover runbook", description: "Documentation for transferring ownership" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setReportKind(option.value as typeof reportKind)}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  reportKind === option.value
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <p className="text-body-strong text-ink">{option.label}</p>
                <p className="text-body-small text-muted">{option.description}</p>
              </button>
            ))}
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewReport(false)}>
          <Button variant="primary" onClick={handleCreateReport}>
            Create report
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Environment Modal */}
      <Modal
        open={showNewEnvironment}
        onClose={() => setShowNewEnvironment(false)}
        title="New client environment"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Configure a deployment environment for the client.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">Environment name</label>
            <input
              type="text"
              value={envName}
              onChange={(e) => setEnvName(e.target.value)}
              placeholder="e.g., Ashanti Microfinance · Kumasi DC"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Environment type</label>
            <div className="space-y-2">
              <button
                onClick={() => setEnvKind("client_cloud")}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  envKind === "client_cloud"
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <p className="text-body-strong text-ink">Client cloud</p>
                <p className="text-body-small text-muted">Deploy to client's AWS, GCP, or Azure account</p>
              </button>
              <button
                onClick={() => setEnvKind("air_gapped")}
                className={`w-full p-3 rounded-sm border text-left transition-all ${
                  envKind === "air_gapped"
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <p className="text-body-strong text-ink">Air-gapped</p>
                <p className="text-body-small text-muted">Offline deployment with bundled artifacts</p>
              </button>
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowNewEnvironment(false)}>
          <Button variant="primary" onClick={handleCreateEnvironment} disabled={!envName}>
            Create environment
          </Button>
        </ModalFooter>
      </Modal>

      {/* Add Handover Item Modal */}
      <Modal
        open={showAddItem}
        onClose={() => setShowAddItem(false)}
        title="Add handover item"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Title</label>
            <input
              type="text"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              placeholder="e.g., Documentation reviewed"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Owner</label>
            <select
              value={newItemOwner}
              onChange={(e) => setNewItemOwner(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">Select owner...</option>
              <option value="usr_ama">Ama Owusu</option>
              <option value="usr_kofi">Kofi Mensah</option>
            </select>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Due date (optional)</label>
            <input
              type="date"
              value={newItemDue}
              onChange={(e) => setNewItemDue(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowAddItem(false)}>
          <Button variant="primary" onClick={handleAddHandoverItem} disabled={!newItemTitle || !newItemOwner}>
            Add item
          </Button>
        </ModalFooter>
      </Modal>

      {/* Add Fee Modal */}
      <Modal
        open={showAddFee}
        onClose={() => setShowAddFee(false)}
        title="Add fee"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Kind</label>
            <div className="space-y-2">
              {(["setup", "retainer", "milestone"] as const).map((kind) => (
                <button
                  key={kind}
                  onClick={() => setNewFeeKind(kind)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    newFeeKind === kind
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <p className="text-body-strong text-ink">{kind.charAt(0).toUpperCase() + kind.slice(1)}</p>
                  <p className="text-body-small text-muted">
                    {kind === "setup" && "One-time setup charge"}
                    {kind === "retainer" && "Monthly recurring fee"}
                    {kind === "milestone" && "Charged at a specific stage"}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Label</label>
            <input
              type="text"
              value={newFeeLabel}
              onChange={(e) => setNewFeeLabel(e.target.value)}
              placeholder="e.g., Setup fee"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-1">Amount (USD)</label>
            <input
              type="text"
              value={newFeeAmount}
              onChange={(e) => setNewFeeAmount(e.target.value)}
              placeholder="e.g., 5000"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          {newFeeKind === "milestone" && (
            <div className="p-3 bg-panel rounded-sm text-body-small text-muted">
              Charged when the engagement moves to Production.
            </div>
          )}
        </div>

        <ModalFooter onCancel={() => setShowAddFee(false)}>
          <Button
            variant="primary"
            onClick={() => {
              console.log("Adding fee:", { kind: newFeeKind, label: newFeeLabel, amount: newFeeAmount });
              setShowAddFee(false);
              setNewFeeLabel("");
              setNewFeeAmount("");
            }}
            disabled={!newFeeLabel || !newFeeAmount}
          >
            Add fee
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}

export default function EngagementDetailPage() {
  return (
    <Suspense fallback={<EngagementDetailLoading />}>
      <EngagementDetailContent />
    </Suspense>
  );
}
