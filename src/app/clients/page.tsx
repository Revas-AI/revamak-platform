"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ArrowRight, LayoutGrid, Copy, Users, Check, X } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, StatGrid, Badge, Button, ListRow, ListRowGroup, DataTable, EmptyState, Modal, ModalFooter, ModalStepper } from "@/components/ui";
import { PoolBar } from "@/components/charts";
import { useShowEmpty } from "@/components/dev";
import { clientStats, gpuPool, clients, pipelines } from "@/lib/mock";

const templates = [
  { id: "support-triage", name: "Support triage", description: "Ticket classification and routing", endpoints: 3 },
  { id: "doc-extraction", name: "Document extraction", description: "OCR and data extraction from documents", endpoints: 2 },
  { id: "chat-assistant", name: "Chat assistant", description: "Customer-facing conversational AI", endpoints: 1 },
];

type Invite = { email: string; role: string };

export default function ClientsPage() {
  const isEmpty = useShowEmpty();
  const router = useRouter();
  const [selectedClient, setSelectedClient] = useState(clients[0]);

  // Add Client modal state
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientStep, setClientStep] = useState(1);
  const [clientName, setClientName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [poolShare, setPoolShare] = useState("20");
  const [markup, setMarkup] = useState("40");
  const [invites, setInvites] = useState<Invite[]>([{ email: "", role: "Client" }]);

  const clientSlug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const currentPoolUsed = gpuPool.reduce((sum, seg) => sum + seg.share, 0);
  const availablePool = 100 - currentPoolUsed;

  const handleAddClient = () => {
    setShowAddClient(true);
    setClientStep(1);
    setClientName("");
    setSelectedTemplate(null);
    setPoolShare("20");
    setMarkup("40");
    setInvites([{ email: "", role: "Client" }]);
  };

  const handleCloseModal = () => {
    setShowAddClient(false);
  };

  const handleNextStep = () => {
    if (clientStep < 4) {
      setClientStep(clientStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (clientStep > 1) {
      setClientStep(clientStep - 1);
    }
  };

  const addInvite = () => {
    setInvites([...invites, { email: "", role: "Client" }]);
  };

  const removeInvite = (index: number) => {
    if (invites.length > 1) {
      setInvites(invites.filter((_, i) => i !== index));
    }
  };

  const updateInvite = (index: number, field: keyof Invite, value: string) => {
    setInvites(invites.map((inv, i) => (i === index ? { ...inv, [field]: value } : inv)));
  };

  const handleCreateClient = () => {
    console.log("Creating client:", {
      name: clientName,
      template: selectedTemplate,
      poolShare,
      markup,
      invites: invites.filter((i) => i.email),
    });
    setShowAddClient(false);
  };

  // Edit quotas modal state
  const [showEditQuotas, setShowEditQuotas] = useState(false);
  const [quotaValues, setQuotaValues] = useState<Record<string, number>>({});

  const handleEditQuotas = () => {
    // Initialize quota values from current pool
    const values: Record<string, number> = {};
    gpuPool.forEach((seg) => {
      values[seg.name] = seg.share;
    });
    setQuotaValues(values);
    setShowEditQuotas(true);
  };

  const handleSaveQuotas = () => {
    console.log("Saving quotas:", quotaValues);
    setShowEditQuotas(false);
  };

  // Send invoice modal state
  const [showSendInvoice, setShowSendInvoice] = useState(false);
  const [isSendingInvoice, setIsSendingInvoice] = useState(false);

  const handleSendInvoice = () => {
    setShowSendInvoice(true);
    setIsSendingInvoice(false);
  };

  const handleConfirmSendInvoice = async () => {
    setIsSendingInvoice(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Invoice sent to:", selectedClient.name);
    setIsSendingInvoice(false);
    setShowSendInvoice(false);
  };

  // Open workspace modal state
  const [showWorkspace, setShowWorkspace] = useState(false);

  const handleOpenWorkspace = () => {
    setShowWorkspace(true);
  };

  const handleEnterWorkspace = () => {
    // In a real app, this would switch workspace context
    // For now, navigate to dashboard with the client context
    setShowWorkspace(false);
    console.log("Entering workspace:", selectedClient.name);
    router.push("/");
  };

  if (isEmpty) {
    return (
      <AppShell
        section="FDE"
        title="Client workspaces"
        action={{ label: "Add client", icon: Plus, onClick: handleAddClient }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={Users}
            title="No clients yet"
            description="Run one proven pipeline across many client workspaces, with isolated billing. Add your first client to start forward deploying."
            action={{
              label: "Add your first client",
              icon: Plus,
              onClick: handleAddClient,
            }}
            secondaryAction={{
              label: "Learn about forward deployment",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="FDE"
      title="Client workspaces"
      action={{ label: "Add client", icon: Plus, onClick: handleAddClient }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={clientStats} />

        {/* GPU pool allocation */}
        <Card>
          <SectionHeader
            title="GPU pool allocation"
            subtitle="Quotas per client · isolated namespaces"
            trailing={
              <Button variant="secondary" onClick={handleEditQuotas}>Edit quotas</Button>
            }
          />
          <PoolBar segments={gpuPool} />
        </Card>

        {/* Clients table + Detail */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 xl:gap-6">
          {/* Clients */}
          <Card>
            <SectionHeader
              title="Clients"
              trailing={
                <Button variant="secondary" icon={Copy}>Export</Button>
              }
            />

            {/* Table for desktop/tablet */}
            <div className="hidden md:block">
              <DataTable
                columns={[
                  { key: "name", header: "Client", className: "w-1/3" },
                  { key: "endpoints", header: "Endpoints" },
                  { key: "spend", header: "Spend · Nov" },
                  {
                    key: "status",
                    header: "Status",
                    render: (item) => (
                      <Badge tone={item.status.tone}>{item.status.label}</Badge>
                    ),
                  },
                ]}
                data={clients}
                keyField="name"
                onRowClick={(item) => setSelectedClient(item)}
              />
            </div>

            {/* List rows for phone */}
            <div className="md:hidden">
              <ListRowGroup>
                {clients.map((client) => (
                  <ListRow
                    key={client.name}
                    title={client.name}
                    meta={`${client.endpoints} endpoints · ${client.spend}`}
                    trailing={<Badge tone={client.status.tone}>{client.status.label}</Badge>}
                    onClick={() => setSelectedClient(client)}
                    selected={selectedClient.name === client.name}
                  />
                ))}
              </ListRowGroup>
            </div>
          </Card>

          {/* Client detail */}
          <Card>
            <SectionHeader
              title={selectedClient.name}
              subtitle={`${selectedClient.workload} · ${selectedClient.endpoints} endpoints · ${selectedClient.regions}`}
              trailing={<Badge tone={selectedClient.status.tone}>{selectedClient.status.label}</Badge>}
            />

            {/* Rebill lines */}
            <div className="space-y-0 divide-y divide-line">
              <div className="flex justify-between py-3">
                <span className="text-body text-muted">GPU hours · Nov</span>
                <span className="text-body text-ink">{selectedClient.rebill.gpuHours}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-body text-muted">Tokens served</span>
                <span className="text-body text-ink">{selectedClient.rebill.tokens}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-body text-muted">Cost to serve</span>
                <span className="text-body text-ink">{selectedClient.rebill.cost}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-body text-muted">Rebill at +40%</span>
                <span className="text-body-strong text-ink">{selectedClient.rebill.rebill}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button variant="primary" icon={ArrowRight} fullWidth className="flex-1" onClick={handleSendInvoice}>
                Send invoice
              </Button>
              <Button variant="secondary" icon={LayoutGrid} fullWidth className="flex-1" onClick={handleOpenWorkspace}>
                Open workspace
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Add Client Modal */}
      <Modal
        open={showAddClient}
        onClose={handleCloseModal}
        title={
          clientStep === 1
            ? "Client details"
            : clientStep === 2
            ? "Choose a template"
            : clientStep === 3
            ? "Pool and billing"
            : "Invite people"
        }
        step={{ current: clientStep, total: 4 }}
      >
        <ModalStepper steps={4} current={clientStep} />

        {/* Step 1: Details */}
        {clientStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Create an isolated workspace for this client with their own data, endpoints, and billing.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-1">Client name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g., Northwind Clinics"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
              {clientSlug && (
                <p className="text-body-small text-muted mt-1">
                  Workspace URL: revamak.app/{clientSlug}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Template */}
        {clientStep === 2 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Start from a template pipeline. The client gets their own copy with isolated data and secrets.
            </p>

            <div className="space-y-2">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedTemplate === template.id
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{template.name}</p>
                      <p className="text-body-small text-muted">{template.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{template.endpoints} endpoints</Badge>
                      {selectedTemplate === template.id && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Pool + Billing */}
        {clientStep === 3 && (
          <div className="space-y-6">
            <p className="text-body text-muted">
              Allocate GPU capacity and set the billing markup for this client.
            </p>

            <div>
              <label className="text-body-small text-muted block mb-1">Pool share (%)</label>
              <input
                type="number"
                value={poolShare}
                onChange={(e) => setPoolShare(e.target.value)}
                min="1"
                max={availablePool}
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                {availablePool}% available · This client will get {poolShare}% of GPU capacity
              </p>
            </div>

            {/* Pool preview */}
            <div>
              <label className="text-label-mono text-muted block mb-2">POOL PREVIEW</label>
              <div className="h-6 bg-panel rounded-sm flex overflow-hidden">
                {gpuPool.map((seg, i) => (
                  <div
                    key={i}
                    className="h-full"
                    style={{
                      width: `${seg.share}%`,
                      backgroundColor: seg.color,
                    }}
                  />
                ))}
                <div
                  className="h-full bg-ember"
                  style={{ width: `${Math.min(Number(poolShare), availablePool)}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-body-small text-muted">Existing clients</span>
                <span className="text-body-small text-ember-text">{clientName || "New client"}: {poolShare}%</span>
              </div>
            </div>

            <div>
              <label className="text-body-small text-muted block mb-1">Markup (%)</label>
              <input
                type="number"
                value={markup}
                onChange={(e) => setMarkup(e.target.value)}
                min="0"
                max="100"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
              />
              <p className="text-body-small text-muted mt-1">
                Rebill = cost × {(1 + Number(markup) / 100).toFixed(2)}
              </p>
            </div>

            {/* Billing estimate */}
            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Plan addition</span>
                  <span className="text-body text-ink">+$49 / month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pool share</span>
                  <span className="text-body text-ink">{poolShare}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Markup</span>
                  <span className="text-body text-ink">+{markup}%</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Step 4: People */}
        {clientStep === 4 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Invite the client's team. They'll only see their own workspace.
            </p>

            <div className="space-y-3">
              {invites.map((invite, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <div className="flex-1">
                    <input
                      type="email"
                      value={invite.email}
                      onChange={(e) => updateInvite(index, "email", e.target.value)}
                      placeholder="email@client.com"
                      className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
                    />
                  </div>
                  <select
                    value={invite.role}
                    onChange={(e) => updateInvite(index, "role", e.target.value)}
                    className="w-28 h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="Client">Client</option>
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
            <Card className="bg-panel">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Client</span>
                  <span className="text-body-strong text-ink">{clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Template</span>
                  <span className="text-body text-ink">
                    {templates.find((t) => t.id === selectedTemplate)?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Pool share</span>
                  <span className="text-body text-ink">{poolShare}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Invites</span>
                  <span className="text-body text-ink">
                    {invites.filter((i) => i.email).length} people
                  </span>
                </div>
              </div>
            </Card>
          </div>
        )}

        <ModalFooter onCancel={handleCloseModal}>
          {clientStep > 1 && (
            <Button variant="secondary" onClick={handlePrevStep}>
              Back
            </Button>
          )}
          {clientStep < 4 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              disabled={
                (clientStep === 1 && !clientName) ||
                (clientStep === 2 && !selectedTemplate)
              }
            >
              Continue
            </Button>
          ) : (
            <Button variant="ember" onClick={handleCreateClient}>
              Create client workspace
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* Edit Quotas Modal */}
      <Modal
        open={showEditQuotas}
        onClose={() => setShowEditQuotas(false)}
        title="Edit GPU quotas"
      >
        <div className="space-y-6">
          <p className="text-body text-muted">
            Adjust GPU pool allocation for each client. Total must not exceed 100%.
          </p>

          <div className="space-y-4">
            {gpuPool.map((seg) => (
              <div key={seg.name}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-body text-ink">{seg.name}</label>
                  <span className="text-body-small text-muted">{quotaValues[seg.name] || seg.share}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={quotaValues[seg.name] || seg.share}
                  onChange={(e) => setQuotaValues({ ...quotaValues, [seg.name]: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            ))}
          </div>

          {/* Pool preview */}
          <div>
            <label className="text-label-mono text-muted block mb-2">POOL PREVIEW</label>
            <div className="h-6 bg-panel rounded-sm flex overflow-hidden">
              {gpuPool.map((seg) => (
                <div
                  key={seg.name}
                  className="h-full"
                  style={{
                    width: `${quotaValues[seg.name] || seg.share}%`,
                    backgroundColor: seg.color,
                  }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-body-small text-muted">
                Total: {Object.values(quotaValues).reduce((a, b) => a + b, 0) || gpuPool.reduce((a, b) => a + b.share, 0)}%
              </span>
              <span className="text-body-small text-muted">
                Available: {100 - (Object.values(quotaValues).reduce((a, b) => a + b, 0) || gpuPool.reduce((a, b) => a + b.share, 0))}%
              </span>
            </div>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowEditQuotas(false)}>
          <Button variant="primary" onClick={handleSaveQuotas}>
            Save quotas
          </Button>
        </ModalFooter>
      </Modal>

      {/* Open Workspace Modal */}
      <Modal
        open={showWorkspace}
        onClose={() => setShowWorkspace(false)}
        title={`${selectedClient.name} workspace`}
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            View and manage this client's isolated workspace.
          </p>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Client</span>
                <span className="text-body-strong text-ink">{selectedClient.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Workload</span>
                <span className="text-body text-ink">{selectedClient.workload}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Endpoints</span>
                <span className="text-body text-ink">{selectedClient.endpoints}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Regions</span>
                <span className="text-body text-ink">{selectedClient.regions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Status</span>
                <Badge tone={selectedClient.status.tone}>{selectedClient.status.label}</Badge>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-card p-4 text-center">
              <p className="text-number-large text-ink">{selectedClient.rebill.gpuHours}</p>
              <p className="text-body-small text-muted">GPU hours</p>
            </Card>
            <Card className="bg-card p-4 text-center">
              <p className="text-number-large text-ink">{selectedClient.rebill.tokens}</p>
              <p className="text-body-small text-muted">Tokens served</p>
            </Card>
          </div>

          <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
            <p className="text-body text-healthy">
              This workspace is isolated with its own data, secrets, and billing.
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowWorkspace(false)}>
          <Button variant="secondary" onClick={() => setShowWorkspace(false)}>
            Close
          </Button>
          <Button variant="primary" icon={LayoutGrid} onClick={handleEnterWorkspace}>
            Enter workspace
          </Button>
        </ModalFooter>
      </Modal>

      {/* Send Invoice Modal */}
      <Modal
        open={showSendInvoice}
        onClose={() => setShowSendInvoice(false)}
        title="Send invoice"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Send the November invoice to {selectedClient.name}.
          </p>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Client</span>
                <span className="text-body-strong text-ink">{selectedClient.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">GPU hours</span>
                <span className="text-body text-ink">{selectedClient.rebill.gpuHours}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Tokens served</span>
                <span className="text-body text-ink">{selectedClient.rebill.tokens}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Cost to serve</span>
                <span className="text-body text-ink">{selectedClient.rebill.cost}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line">
                <span className="text-body-strong text-ink">Invoice total (+40%)</span>
                <span className="text-body-strong text-ink">{selectedClient.rebill.rebill}</span>
              </div>
            </div>
          </Card>

          <div className="p-3 bg-panel rounded-sm">
            <p className="text-body-small text-muted">
              Invoice will be sent to the billing contact at {selectedClient.name.toLowerCase().replace(/\s+/g, "")}@email.com
            </p>
          </div>
        </div>

        <ModalFooter onCancel={() => setShowSendInvoice(false)}>
          <Button
            variant="primary"
            icon={ArrowRight}
            onClick={handleConfirmSendInvoice}
            disabled={isSendingInvoice}
          >
            {isSendingInvoice ? "Sending..." : "Send invoice"}
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
