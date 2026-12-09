"use client";

import { useState } from "react";
import { AlertTriangle, User } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Modal, ModalFooter } from "@/components/ui";
import { staffing } from "@/lib/mock";

export default function StaffingPage() {
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const formatWeekLabel = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getAllocationColor = (pct: number) => {
    if (pct === 0) return "bg-panel";
    if (pct <= 80) return "bg-healthy";
    if (pct <= 100) return "bg-ember";
    return "bg-ember-text"; // overallocated
  };

  const formatUtilisation = (bp: number) => {
    return `${(bp / 100).toFixed(0)}%`;
  };

  return (
    <AppShell section="FDE" title="Staffing">
      <div className="space-y-6">
        <Card>
          <SectionHeader
            title="Team allocation"
            subtitle="Next 8 weeks"
          />

          {/* Desktop view - allocation grid */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left text-label-mono text-muted py-2 pr-4 w-48">Team member</th>
                  {staffing.weeks.map((week) => (
                    <th key={week} className="text-center text-label-mono text-muted py-2 px-2 w-20">
                      {formatWeekLabel(week)}
                    </th>
                  ))}
                  <th className="text-right text-label-mono text-muted py-2 pl-4">Utilisation</th>
                </tr>
              </thead>
              <tbody>
                {staffing.rows.map((row) => (
                  <tr key={row.userId} className="border-t border-line">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-panel flex items-center justify-center text-body-small text-muted">
                          {row.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-body text-ink">{row.name}</p>
                          <div className="flex gap-1 mt-0.5">
                            {row.skills.slice(0, 2).map((skill) => (
                              <Badge key={skill.tag} tone="neutral">{skill.tag}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    {row.allocationPctByWeek.map((pct, index) => (
                      <td key={index} className="py-3 px-2">
                        <div className="flex flex-col items-center gap-1">
                          <div
                            className={`w-12 h-6 rounded-sm flex items-center justify-center text-body-small ${
                              pct === 0 ? "text-muted" : pct > 100 ? "text-white" : "text-on-night"
                            } ${getAllocationColor(pct)}`}
                          >
                            {pct > 0 ? `${pct}%` : "—"}
                          </div>
                        </div>
                      </td>
                    ))}
                    <td className="py-3 pl-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className={`text-body ${row.overallocated ? "text-ember-text" : "text-ink"}`}>
                          {formatUtilisation(row.billableUtilisationBp)}
                        </span>
                        {row.overallocated && (
                          <AlertTriangle size={14} className="text-ember-text" />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/tablet view - cards */}
          <div className="lg:hidden space-y-4">
            {staffing.rows.map((row) => (
              <div key={row.userId} className="p-4 bg-panel rounded-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-card flex items-center justify-center text-body text-muted">
                      {row.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-body-strong text-ink">{row.name}</p>
                      <div className="flex gap-1 mt-0.5">
                        {row.skills.slice(0, 2).map((skill) => (
                          <Badge key={skill.tag} tone="neutral">{skill.tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-body-strong ${row.overallocated ? "text-ember-text" : "text-ink"}`}>
                      {formatUtilisation(row.billableUtilisationBp)}
                    </p>
                    <p className="text-body-small text-muted">utilisation</p>
                  </div>
                </div>

                <div className="flex gap-1">
                  {row.allocationPctByWeek.map((pct, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-2 rounded-sm ${getAllocationColor(pct)}`}
                      title={`${formatWeekLabel(staffing.weeks[index])}: ${pct}%`}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-body-small text-muted">{formatWeekLabel(staffing.weeks[0])}</span>
                  <span className="text-body-small text-muted">{formatWeekLabel(staffing.weeks[staffing.weeks.length - 1])}</span>
                </div>

                {row.overallocated && (
                  <div className="flex items-center gap-2 mt-3 p-2 bg-ember-tint rounded-sm">
                    <AlertTriangle size={14} className="text-ember-text" />
                    <span className="text-body-small text-ember-text">Overallocated in some weeks</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-line">
            <div className="flex items-center gap-4 text-body-small text-muted">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-healthy" />
                <span>≤80%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-ember" />
                <span>81–100%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-ember-text" />
                <span>&gt;100%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-panel" />
                <span>Unallocated</span>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <SectionHeader
            title="Assignments"
            trailing={<Button variant="primary" onClick={() => setShowAssignModal(true)}>Assign</Button>}
          />
          <p className="text-body text-muted">
            Click Assign to add team members to engagements. Allocations are shown in percentage of weekly capacity.
          </p>
        </Card>
      </div>

      {/* Assign Modal */}
      <Modal
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign team member"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-1">Team member</label>
            <select
              value={selectedUser || ""}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="">Select...</option>
              {staffing.rows.map((row) => (
                <option key={row.userId} value={row.userId}>{row.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Engagement</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Select...</option>
              <option value="eng_northwind_triage">Northwind Clinics: triage assistant</option>
              <option value="eng_kente_faq">Kente Retail: FAQ bot</option>
              <option value="eng_ashanti_credit">Ashanti Microfinance: loan triage</option>
            </select>
          </div>
          <div>
            <label className="text-body-small text-muted block mb-1">Allocation %</label>
            <input
              type="number"
              min="0"
              max="100"
              placeholder="50"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-1">Start week</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                {staffing.weeks.map((week) => (
                  <option key={week} value={week}>{formatWeekLabel(week)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">End week</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                {staffing.weeks.map((week) => (
                  <option key={week} value={week}>{formatWeekLabel(week)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowAssignModal(false)}>
          <Button variant="primary" onClick={() => setShowAssignModal(false)}>
            Assign
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
