"use client";

import { useState } from "react";
import { BookOpen, Plus, ArrowRight, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, DataTable, Toggle, CodeBlock, UsageBar, Modal, ModalFooter } from "@/components/ui";
import { SharedPoolCard } from "@/components/SharedPoolCard";
import { SupportAccessCard } from "@/components/SupportAccessCard";
import { settingsSections, settings, notifications, integrations, webhooks } from "@/lib/mock";

const sections = [
  "Workspace",
  "Members & roles",
  "Security & SSO",
  "Compute",
  "API keys",
  "Secrets",
  "Data",
  "AI assistants",
  "Billing & usage",
  "Notifications",
  "Integrations",
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("Workspace");

  // Transfer ownership modal state
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferEmail, setTransferEmail] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  const handleTransfer = () => {
    setShowTransfer(true);
    setTransferEmail("");
  };

  const handleConfirmTransfer = async () => {
    setIsTransferring(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Transferring ownership to:", transferEmail);
    setIsTransferring(false);
    setShowTransfer(false);
  };

  // Delete workspace modal state
  const [showDelete, setShowDelete] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setShowDelete(true);
    setDeleteConfirmation("");
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log("Workspace deleted");
    setIsDeleting(false);
    setShowDelete(false);
    // In a real app, would redirect to workspace selection or home
  };

  // Change plan modal state
  const [showChangePlan, setShowChangePlan] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("team");

  const plans = [
    { id: "starter", name: "Starter", price: "$49", features: ["5 pipelines", "2 team members", "1,000 GPU hours"] },
    { id: "team", name: "Team", price: "$199", features: ["Unlimited pipelines", "10 team members", "5,000 GPU hours", "SSO"] },
    { id: "enterprise", name: "Enterprise", price: "Custom", features: ["Everything in Team", "Unlimited members", "Dedicated support", "SLA"] },
  ];

  const handleChangePlan = () => {
    setShowChangePlan(true);
  };

  const handleConfirmPlanChange = () => {
    console.log("Changing plan to:", selectedPlan);
    setShowChangePlan(false);
  };

  // Update payment modal state
  const [showUpdatePayment, setShowUpdatePayment] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);

  const handleUpdatePayment = () => {
    setShowUpdatePayment(true);
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
  };

  const handleConfirmUpdatePayment = async () => {
    setIsUpdatingPayment(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Payment method updated");
    setIsUpdatingPayment(false);
    setShowUpdatePayment(false);
  };

  return (
    <AppShell
      section="SETTINGS"
      title={activeSection}
      action={{ label: "Docs", icon: BookOpen }}
    >
      <div className="flex gap-6">
        {/* Sub-nav - desktop */}
        <nav className="hidden xl:block w-[220px] flex-shrink-0">
          <p className="text-label-mono text-muted px-3 mb-3">{settings.workspace.name}</p>
          <ul className="space-y-0.5">
            {sections.map((section) => (
              <li key={section}>
                <button
                  onClick={() => setActiveSection(section)}
                  className={`w-full text-left px-3 py-2 rounded-sm text-body transition-colors ${
                    activeSection === section
                      ? "bg-panel text-body-strong text-ink"
                      : "text-muted hover:bg-panel/50"
                  }`}
                >
                  {section}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sub-nav - tablet (horizontal pills) */}
        <div className="hidden md:flex xl:hidden gap-2 overflow-x-auto pb-4 mb-4 border-b border-line absolute top-0 left-0 right-0 px-6 pt-4 bg-paper z-10">
          {sections.map((section) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`px-4 py-2 rounded-full text-body-small font-medium whitespace-nowrap transition-colors ${
                activeSection === section
                  ? "bg-ink text-on-night"
                  : "border border-line text-ink hover:bg-panel"
              }`}
            >
              {section}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 md:pt-16 xl:pt-0">
          {/* Mobile section selector */}
          <div className="md:hidden">
            <select
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value)}
              className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              {sections.map((section) => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>

          {/* Workspace */}
          {activeSection === "Workspace" && (
            <>
              <Card>
                <SectionHeader title="General" />
                <div className="space-y-4">
                  <div>
                    <label className="text-body-small text-muted block mb-1">Workspace name</label>
                    <input
                      type="text"
                      defaultValue={settings.workspace.name}
                      className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                  </div>
                  <div>
                    <label className="text-body-small text-muted block mb-1">URL</label>
                    <input
                      type="text"
                      defaultValue={settings.workspace.url}
                      className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-muted"
                      disabled
                    />
                  </div>
                  <Button variant="primary">Save changes</Button>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Quality gate defaults" />
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-line">
                    <div>
                      <p className="text-body-strong text-ink">Max quality drop</p>
                      <p className="text-body-small text-muted">Reject configs that drop quality below this threshold</p>
                    </div>
                    <span className="text-body text-ink">{settings.workspace.gate.maxQualityDrop}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-line">
                    <div>
                      <p className="text-body-strong text-ink">p95 SLO</p>
                      <p className="text-body-small text-muted">Target latency for the 95th percentile</p>
                    </div>
                    <span className="text-body text-ink">{settings.workspace.gate.sloP95}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-line">
                    <div>
                      <p className="text-body-strong text-ink">Auto-rollback</p>
                      <p className="text-body-small text-muted">Automatically revert if quality drops during rollout</p>
                    </div>
                    <Toggle checked={settings.workspace.gate.autoRollback} />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-body-strong text-ink">Require approval to promote</p>
                      <p className="text-body-small text-muted">Promotions need admin approval</p>
                    </div>
                    <Toggle checked={settings.workspace.gate.requireApproval} />
                  </div>
                </div>
              </Card>

              <SupportAccessCard />

              <Card variant="alert">
                <SectionHeader title="Danger zone" />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">Transfer ownership</p>
                      <p className="text-body-small text-muted">Transfer this workspace to another user</p>
                    </div>
                    <Button variant="secondary" onClick={handleTransfer}>Transfer</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">Delete workspace</p>
                      <p className="text-body-small text-muted">Permanently delete this workspace and all data</p>
                    </div>
                    <Button variant="ember" onClick={handleDelete}>Delete</Button>
                  </div>
                </div>
              </Card>
            </>
          )}

          {/* Members & roles */}
          {activeSection === "Members & roles" && (
            <>
              <Card>
                <SectionHeader
                  title="Members"
                  subtitle="6 members · 2 pending invites · 6 of 10 seats"
                  trailing={<Button variant="primary" icon={Plus}>Invite member</Button>}
                />
                <DataTable
                  columns={[
                    { key: "name", header: "Member", className: "w-1/4" },
                    {
                      key: "role",
                      header: "Role",
                      render: (item) => (
                        <Badge tone={item.role === "Owner" ? "promoted" : "neutral"}>{item.role}</Badge>
                      ),
                    },
                    { key: "signIn", header: "Sign-in method" },
                    { key: "lastActive", header: "Last active" },
                  ]}
                  data={settings.members}
                  keyField="email"
                />
              </Card>

              <Card>
                <SectionHeader title="Pending invites" />
                <ListRowGroup>
                  {settings.invites.map((invite) => (
                    <ListRow
                      key={invite.email}
                      title={invite.email}
                      meta={invite.meta}
                      trailing={
                        <button className="text-body-small text-ember-text hover:underline">Resend</button>
                      }
                    />
                  ))}
                </ListRowGroup>
              </Card>

              <Card>
                <SectionHeader title="Roles" />
                <ListRowGroup>
                  {settings.roles.map((role) => (
                    <ListRow
                      key={role.role}
                      title={role.role}
                      meta={role.can}
                    />
                  ))}
                </ListRowGroup>
              </Card>
            </>
          )}

          {/* Secrets - redirect to dedicated page */}
          {activeSection === "Secrets" && (
            <Card>
              <SectionHeader title="Secrets" subtitle="Tokens and keys your pipelines use" />
              <p className="text-body text-muted mb-4">
                Manage secrets that are referenced in your pipeline specs. Values are encrypted and never shown again after you save them.
              </p>
              <Button variant="primary" icon={ArrowRight} onClick={() => window.location.href = "/settings/secrets"}>
                Go to Secrets
              </Button>
            </Card>
          )}

          {/* Data - redirect to dedicated page */}
          {activeSection === "Data" && (
            <Card>
              <SectionHeader title="Data" subtitle="Data region, retention, export and deletion" />
              <p className="text-body text-muted mb-4">
                Manage data region, retention settings, traffic capture, workspace export and deletion.
              </p>
              <Button variant="primary" icon={ArrowRight} onClick={() => window.location.href = "/settings/data"}>
                Go to Data settings
              </Button>
            </Card>
          )}

          {/* AI assistants - redirect to dedicated page */}
          {activeSection === "AI assistants" && (
            <Card>
              <SectionHeader title="AI assistants" subtitle="Connect Claude, Cursor and other MCP clients" />
              <p className="text-body text-muted mb-4">
                Let AI assistants work with your workspace. They write code that runs in a sandbox and ask before making changes.
              </p>
              <Button variant="primary" icon={ArrowRight} onClick={() => window.location.href = "/settings/assistants"}>
                Go to AI assistants
              </Button>
            </Card>
          )}

          {/* Billing & usage */}
          {activeSection === "Billing & usage" && (
            <>
              <Card variant="night">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-label-mono text-on-night-muted mb-1">{settings.billing.plan.toUpperCase()}</p>
                    <p className="text-heading-section text-on-night">
                      ${settings.billing.base} / month + {settings.billing.workspaces} client workspaces × ${settings.billing.perWorkspace} = ${settings.billing.total} / month
                    </p>
                    <p className="text-body-small text-on-night-muted mt-1">Next invoice {settings.billing.nextInvoice}</p>
                  </div>
                  <Button variant="ember" onClick={handleChangePlan}>Change plan</Button>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Usage" />
                <div className="space-y-6">
                  {settings.billing.usage.map((item) => (
                    <UsageBar
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      percentage={item.pct}
                    />
                  ))}
                </div>
              </Card>

              <Card>
                <SectionHeader
                  title="Invoices"
                  trailing={<Button variant="secondary" onClick={handleUpdatePayment}>Update payment</Button>}
                />
                <DataTable
                  columns={[
                    { key: "period", header: "Period" },
                    { key: "detail", header: "Detail" },
                    { key: "amount", header: "Amount" },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => (
                        <Badge tone={item.status.tone}>{item.status.label}</Badge>
                      ),
                    },
                  ]}
                  data={settings.billing.invoices}
                  keyField="period"
                />
              </Card>
            </>
          )}

          {/* Compute */}
          {activeSection === "Compute" && (
            <>
              <Card>
                <SectionHeader
                  title="Compute targets"
                  trailing={<Button variant="primary" icon={Plus}>Add target</Button>}
                />
                <DataTable
                  columns={[
                    { key: "name", header: "Target", className: "w-1/4" },
                    { key: "hw", header: "Hardware" },
                    { key: "agent", header: "Agent" },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => (
                        <Badge tone={item.status.tone}>{item.status.label}</Badge>
                      ),
                    },
                  ]}
                  data={settings.compute.targets}
                  keyField="name"
                />
              </Card>

              <Card>
                <SectionHeader title="Agent install" />
                <CodeBlock code="curl -fsSL get.revamak.app | sh -s -- --token <your-token>" />
              </Card>

              <Card>
                <SectionHeader title="Spend limits" />
                <div className="space-y-6">
                  <UsageBar
                    label="Monthly GPU budget"
                    value={`$${settings.compute.budget.used.toLocaleString()} of $${settings.compute.budget.limit.toLocaleString()}`}
                    percentage={(settings.compute.budget.used / settings.compute.budget.limit) * 100}
                  />
                  <div className="flex items-center justify-between py-3 border-t border-line">
                    <div>
                      <p className="text-body-strong text-ink">Per-sweep cap</p>
                      <p className="text-body-small text-muted">Maximum spend per sweep run</p>
                    </div>
                    <span className="text-body text-ink">${settings.compute.perSweepCap}</span>
                  </div>
                </div>
              </Card>

              <SharedPoolCard />
            </>
          )}

          {/* API keys */}
          {activeSection === "API keys" && (
            <>
              <Card>
                <SectionHeader
                  title="API keys"
                  trailing={<Button variant="primary" icon={Plus}>Create key</Button>}
                />
                <DataTable
                  columns={[
                    { key: "name", header: "Name", className: "w-1/4" },
                    { key: "key", header: "Key" },
                    { key: "scope", header: "Scope" },
                    { key: "lastUsed", header: "Last used" },
                    {
                      key: "revoke",
                      header: "",
                      render: () => (
                        <button className="text-body-small text-ember-text hover:underline">Revoke</button>
                      ),
                    },
                  ]}
                  data={settings.apiKeys}
                  keyField="name"
                />
              </Card>

              <Card>
                <SectionHeader title="CLI" />
                <p className="text-body text-muted mb-3">Install the Revamak CLI to run sweeps from your terminal.</p>
                <CodeBlock code="npm install -g @revamak/cli && revamak auth login" />
              </Card>
            </>
          )}

          {/* Security & SSO */}
          {activeSection === "Security & SSO" && (
            <>
              <Card>
                <SectionHeader title="Sign-in methods" />
                <div className="space-y-0 divide-y divide-line">
                  {settings.security.methods.map((method) => (
                    <div key={method.name} className="flex items-center justify-between py-4">
                      <span className="text-body text-ink">{method.name}</span>
                      <Toggle checked={method.on} />
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-body text-ink">Enterprise SSO</span>
                      <Badge tone="healthy">Configured</Badge>
                    </div>
                    <Button variant="secondary">Edit</Button>
                  </div>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Enterprise SSO" subtitle={`${settings.security.sso.protocol} · Connected ${settings.security.sso.connected}`} />
                <div className="space-y-4">
                  <div>
                    <p className="text-body-small text-muted mb-1">Verified domains</p>
                    <div className="flex flex-wrap gap-2">
                      {settings.security.sso.domains.map((domain) => (
                        <Badge key={domain} tone="neutral">{domain}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-3 border-t border-line">
                    <div>
                      <p className="text-body-strong text-ink">Enforce SSO</p>
                      <p className="text-body-small text-muted">Require SSO for all users on verified domains</p>
                    </div>
                    <Toggle checked={settings.security.sso.enforce} />
                  </div>
                  <div className="flex items-center justify-between py-3 border-t border-line">
                    <div>
                      <p className="text-body-strong text-ink">SCIM provisioning</p>
                      <p className="text-body-small text-muted">Sync users from your identity provider</p>
                    </div>
                    <Toggle checked={settings.security.sso.scim} />
                  </div>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Sessions and 2FA" />
                <div className="space-y-0 divide-y divide-line">
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-body-strong text-ink">Require 2FA</p>
                      <p className="text-body-small text-muted">All users must enable two-factor authentication</p>
                    </div>
                    <Toggle checked={settings.security.require2fa} />
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-body-strong text-ink">Session length</p>
                      <p className="text-body-small text-muted">How long users stay signed in</p>
                    </div>
                    <span className="text-body text-ink">{settings.security.sessionLength}</span>
                  </div>
                </div>
              </Card>
            </>
          )}

          {/* Notifications */}
          {activeSection === "Notifications" && (
            <>
              <p className="text-body text-muted">These are your own notifications. Workspace-wide alert rules live in Monitoring.</p>

              <Card>
                <SectionHeader
                  title="Events"
                  trailing={<Button variant="secondary">Send test</Button>}
                />
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="text-label-mono text-muted text-left py-2 w-1/2">Event</th>
                        <th className="text-label-mono text-muted text-center py-2 w-20">Email</th>
                        <th className="text-label-mono text-muted text-center py-2 w-20">Slack</th>
                        <th className="text-label-mono text-muted text-center py-2 w-20">In-app</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notifications.groups.map((group) => (
                        <>
                          <tr key={group.group}>
                            <td colSpan={4} className="text-label-mono text-muted pt-4 pb-2">{group.group.toUpperCase()}</td>
                          </tr>
                          {group.events.map((event) => (
                            <tr key={event.name} className="border-b border-line">
                              <td className="py-3 text-body text-ink">{event.name}</td>
                              <td className="py-3 text-center"><Toggle checked={event.on[0]} /></td>
                              <td className="py-3 text-center"><Toggle checked={event.on[1]} /></td>
                              <td className="py-3 text-center"><Toggle checked={event.on[2]} /></td>
                            </tr>
                          ))}
                        </>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Delivery" />
                <div className="space-y-4">
                  <div>
                    <label className="text-body-small text-muted block mb-1">Email</label>
                    <input
                      type="email"
                      defaultValue={notifications.delivery.email}
                      className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <Badge tone="neutral">{notifications.delivery.emailMode}</Badge>
                      <span className="text-body-small text-muted">for non-critical events</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-body-small text-muted block mb-1">Slack channel</label>
                    <input
                      type="text"
                      defaultValue={notifications.delivery.slackChannel}
                      className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3 border-t border-line">
                    <div>
                      <p className="text-body-strong text-ink">Quiet hours</p>
                      <p className="text-body-small text-muted">
                        {notifications.delivery.quietHours.from}–{notifications.delivery.quietHours.to} ({notifications.delivery.quietHours.tz})
                      </p>
                    </div>
                    <Toggle checked={notifications.delivery.quietHours.on} />
                  </div>
                </div>
              </Card>
            </>
          )}

          {/* Integrations */}
          {activeSection === "Integrations" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map((integration) => (
                  <Card key={integration.name}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded bg-panel flex items-center justify-center flex-shrink-0">
                        <span className="text-heading-section text-ink">{integration.name[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-body-strong text-ink">{integration.name}</span>
                          <Badge tone={integration.connected ? "healthy" : "neutral"}>
                            {integration.connected ? "Connected" : "Not connected"}
                          </Badge>
                        </div>
                        {integration.detail && (
                          <p className="text-body-small text-muted mb-2">{integration.detail}</p>
                        )}
                        <p className="text-body-small text-muted">{integration.description}</p>
                      </div>
                    </div>
                    <Button variant={integration.connected ? "secondary" : "primary"} fullWidth>
                      {integration.connected ? "Manage" : "Connect"}
                    </Button>
                  </Card>
                ))}
              </div>

              <Card>
                <SectionHeader
                  title="Webhooks"
                  trailing={<Button variant="primary" icon={Plus}>Add webhook</Button>}
                />
                <DataTable
                  columns={[
                    { key: "url", header: "Endpoint", className: "w-1/3" },
                    { key: "events", header: "Events" },
                    { key: "lastDelivery", header: "Last delivery" },
                    {
                      key: "status",
                      header: "Status",
                      render: (item) => (
                        <Badge tone={item.status.tone}>{item.status.label}</Badge>
                      ),
                    },
                  ]}
                  data={webhooks}
                  keyField="url"
                />
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Transfer Ownership Modal */}
      <Modal
        open={showTransfer}
        onClose={() => setShowTransfer(false)}
        title="Transfer ownership"
      >
        <div className="space-y-4">
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-3">
            <AlertTriangle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action cannot be undone</p>
              <p className="text-body-small text-ink mt-1">
                You will lose owner access and the new owner will have full control over this workspace.
              </p>
            </div>
          </div>

          <p className="text-body text-muted">
            Enter the email address of the user you want to transfer ownership to. They must already be a member of this workspace.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">New owner email</label>
            <input
              type="email"
              value={transferEmail}
              onChange={(e) => setTransferEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Workspace</span>
                <span className="text-body-strong text-ink">{settings.workspace.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Your new role</span>
                <Badge tone="neutral">Admin</Badge>
              </div>
            </div>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowTransfer(false)}>
          <Button
            variant="ember"
            onClick={handleConfirmTransfer}
            disabled={isTransferring || !transferEmail}
          >
            {isTransferring ? "Transferring..." : "Transfer ownership"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Workspace Modal */}
      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete workspace"
      >
        <div className="space-y-4">
          <div className="p-3 bg-ember-tint border border-ember rounded-sm flex items-start gap-3">
            <AlertTriangle size={20} className="text-ember-text flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-body-strong text-ember-text">This action is permanent</p>
              <p className="text-body-small text-ink mt-1">
                All pipelines, deployments, monitoring data, secrets, and billing history will be permanently deleted.
              </p>
            </div>
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Workspace</span>
                <span className="text-body-strong text-ink">{settings.workspace.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Pipelines</span>
                <span className="text-body text-ink">4</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Deployments</span>
                <span className="text-body text-ink">7</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Members</span>
                <span className="text-body text-ink">3</span>
              </div>
            </div>
          </Card>

          <div>
            <label className="text-body-small text-muted block mb-1">
              Type <strong>{settings.workspace.name}</strong> to confirm
            </label>
            <input
              type="text"
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder={settings.workspace.name}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        <ModalFooter onCancel={() => setShowDelete(false)}>
          <Button
            variant="ember"
            onClick={handleConfirmDelete}
            disabled={isDeleting || deleteConfirmation !== settings.workspace.name}
          >
            {isDeleting ? "Deleting..." : "Delete workspace"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Change Plan Modal */}
      <Modal
        open={showChangePlan}
        onClose={() => setShowChangePlan(false)}
        title="Change plan"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Select a plan that fits your needs. Changes take effect on your next billing cycle.
          </p>

          <div className="space-y-3">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`w-full p-4 rounded-sm border text-left transition-all ${
                  selectedPlan === plan.id
                    ? "border-ember bg-ember-tint"
                    : "border-line bg-card hover:bg-panel"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-body-strong text-ink">{plan.name}</p>
                    <p className="text-heading-section text-ink">{plan.price}<span className="text-body text-muted">/month</span></p>
                  </div>
                  {selectedPlan === plan.id && (
                    <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </div>
                  )}
                </div>
                <ul className="space-y-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="text-body-small text-muted flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-muted" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Current plan</span>
                <span className="text-body text-ink">{settings.billing.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">New plan</span>
                <span className="text-body-strong text-ink">{plans.find(p => p.id === selectedPlan)?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Effective</span>
                <span className="text-body text-ink">{settings.billing.nextInvoice}</span>
              </div>
            </div>
          </Card>
        </div>

        <ModalFooter onCancel={() => setShowChangePlan(false)}>
          <Button variant="ember" onClick={handleConfirmPlanChange}>
            Confirm change
          </Button>
        </ModalFooter>
      </Modal>

      {/* Update Payment Modal */}
      <Modal
        open={showUpdatePayment}
        onClose={() => setShowUpdatePayment(false)}
        title="Update payment method"
      >
        <div className="space-y-4">
          <p className="text-body text-muted">
            Enter your new card details. Your card will be charged on your next billing date.
          </p>

          <div>
            <label className="text-body-small text-muted block mb-1">Card number</label>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4242 4242 4242 4242"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-1">Expiry date</label>
              <input
                type="text"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="MM / YY"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">CVC</label>
              <input
                type="text"
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value)}
                placeholder="123"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
          </div>

          <Card className="bg-panel">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Current card</span>
                <span className="text-body text-ink">•••• 4242</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Next charge</span>
                <span className="text-body text-ink">{settings.billing.nextInvoice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-small text-muted">Amount</span>
                <span className="text-body-strong text-ink">${settings.billing.total}</span>
              </div>
            </div>
          </Card>

          <p className="text-body-small text-muted">
            Your payment information is securely processed. We never store your full card number.
          </p>
        </div>

        <ModalFooter onCancel={() => setShowUpdatePayment(false)}>
          <Button
            variant="primary"
            onClick={handleConfirmUpdatePayment}
            disabled={isUpdatingPayment || !cardNumber || !cardExpiry || !cardCvc}
          >
            {isUpdatingPayment ? "Updating..." : "Update payment method"}
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
