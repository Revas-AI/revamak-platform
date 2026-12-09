"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FileText, Check, Clock, ChevronRight, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup } from "@/components/ui";
import {
  pendingClientRollout, clientEndpoints, clientReports, northwindCriteria, northwindCriteriaResults
} from "@/lib/mock";

export default function ClientHomePage() {
  const router = useRouter();

  // Client-side date
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const formatWaitingTime = (dateString: string) => {
    if (!now) return "—";
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays < 1) return "Today";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Filter criteria to only show client-visible ones
  const visibleCriteria = northwindCriteria.filter(c => c.clientVisible);
  const criteriaResults = visibleCriteria.map(c => {
    const result = northwindCriteriaResults.find(r => r.criterionId === c.id);
    return { ...c, result };
  });

  // Check if there are pending items
  const hasPendingRollout = pendingClientRollout.state === "AWAITING_CLIENT_APPROVAL";

  return (
    <AppShell
      section="CLIENT"
      title="Home"
    >
      <div className="space-y-6">
        {/* Welcome */}
        <Card>
          <h2 className="text-heading-section text-ink">Welcome, Kwesi</h2>
          <p className="text-body text-muted mt-1">
            Northwind ML runs Northwind Clinics' AI services on Revamak.
          </p>
        </Card>

        {/* Waiting for you */}
        {hasPendingRollout && (
          <Card variant="alert">
            <SectionHeader title="Waiting for you" />
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-card rounded-sm border border-line">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-sm bg-ember-tint flex items-center justify-center">
                    <AlertCircle size={20} className="text-ember-text" />
                  </div>
                  <div>
                    <p className="text-body-strong text-ink">Change to {pendingClientRollout.endpointName}</p>
                    <p className="text-body-small text-muted">
                      Waiting {formatWaitingTime(pendingClientRollout.waitingSince)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={() => router.push("/client/approvals")}
                >
                  Review
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Service health */}
          <Card>
            <SectionHeader title="Service health" />
            <div className="space-y-3">
              {clientEndpoints.map((endpoint, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${endpoint.status === "healthy" ? "bg-healthy" : "bg-ember"}`} />
                    <span className="text-body text-ink">{endpoint.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-body text-ink">p95 {endpoint.p95Today}</p>
                    <p className="text-body-small text-muted">today</p>
                  </div>
                </div>
              ))}

              <div className="pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-body text-muted">This month's uptime</span>
                  <div className="flex items-center gap-2">
                    <span className="text-body-strong text-ink">{clientEndpoints[0].uptimeMonth}</span>
                    <span className="text-body-small text-muted">target {clientEndpoints[0].slaTarget}</span>
                    {clientEndpoints[0].slaMet && <Check size={14} className="text-healthy" />}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Success criteria */}
          <Card>
            <SectionHeader title="Success criteria" />
            <div className="space-y-3">
              {criteriaResults.map((criterion) => (
                <div key={criterion.id} className="flex items-center justify-between py-2 border-b border-line last:border-0">
                  <span className="text-body text-ink">{criterion.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-body text-ink">{criterion.result?.displayValue || "—"}</span>
                    {criterion.result?.status === "met" && <Check size={14} className="text-healthy" />}
                    {criterion.result?.status === "not_met" && <AlertCircle size={14} className="text-ember-text" />}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Latest reports */}
        <Card>
          <SectionHeader
            title="Latest reports"
            trailing={
              <Button variant="secondary" onClick={() => router.push("/client/reports")}>
                View all
              </Button>
            }
          />
          <ListRowGroup>
            {clientReports.slice(0, 3).map((report) => (
              <ListRow
                key={report.id}
                title={report.title}
                meta={formatRelativeTime(report.sharedAt)}
                leading={
                  <div className="w-10 h-10 rounded-sm bg-panel flex items-center justify-center">
                    <FileText size={18} className="text-muted" />
                  </div>
                }
                trailing={
                  report.signedOff ? (
                    <Badge tone="healthy">Signed off</Badge>
                  ) : (
                    <Badge tone="promoted">Needs sign-off</Badge>
                  )
                }
                onClick={() => router.push(`/client/reports/${report.id}`)}
              />
            ))}
          </ListRowGroup>
        </Card>
      </div>
    </AppShell>
  );
}
