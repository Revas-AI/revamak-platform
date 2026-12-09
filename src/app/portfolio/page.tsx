"use client";

import { useRouter } from "next/navigation";
import { TrendingUp, AlertTriangle, Clock, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, StatCard, StatGrid, DataTable, ListRow, ListRowGroup } from "@/components/ui";
import { portfolio, engagements } from "@/lib/mock";

export default function PortfolioPage() {
  const router = useRouter();

  const formatMoney = (micros: number) => {
    return `$${(micros / 1_000_000).toLocaleString()}`;
  };

  const getEngagement = (engagementId: string) => {
    return engagements.find(e => e.id === engagementId);
  };

  const stats = [
    {
      label: "Monthly revenue",
      value: formatMoney(portfolio.revenueMonthMicros),
      note: "Across all engagements",
    },
    {
      label: "Monthly margin",
      value: formatMoney(portfolio.marginMonthMicros),
      note: `${((portfolio.marginMonthMicros / portfolio.revenueMonthMicros) * 100).toFixed(0)}% margin`,
    },
    {
      label: "Active engagements",
      value: String(portfolio.rows.length),
      note: "Discovery, pilot, production",
    },
    {
      label: "At risk",
      value: String(portfolio.rows.filter(r => r.slaAtRisk || r.flags.includes("renewal_soon")).length),
      note: "SLA or renewal",
    },
  ];

  const healthTone: Record<string, "healthy" | "alert" | "neutral"> = {
    "Healthy": "healthy",
    "At risk": "alert",
    "—": "neutral",
  };

  return (
    <AppShell section="FDE" title="Portfolio">
      <div className="space-y-6">
        <StatGrid stats={stats} />

        <Card>
          <SectionHeader title="Engagements" />

          {/* Desktop table */}
          <div className="hidden lg:block">
            <DataTable
              columns={[
                {
                  key: "engagement",
                  header: "Engagement",
                  className: "w-1/4",
                  render: (item) => {
                    const engagement = getEngagement(item.engagementId);
                    return (
                      <div>
                        <p className="text-body-strong text-ink">{engagement?.name || item.engagementId}</p>
                        <p className="text-body-small text-muted">{engagement?.clientName}</p>
                      </div>
                    );
                  },
                },
                {
                  key: "health",
                  header: "Health",
                  render: (item) => (
                    <Badge tone={healthTone[item.health] || "neutral"}>{item.health}</Badge>
                  ),
                },
                {
                  key: "criteria",
                  header: "Criteria",
                  render: (item) => {
                    if (item.criteriaTotal === 0) return <span className="text-muted">—</span>;
                    const pct = (item.criteriaMet / item.criteriaTotal) * 100;
                    return (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-panel rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct === 100 ? "bg-healthy" : "bg-ember"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-body-small text-muted">{item.criteriaMet}/{item.criteriaTotal}</span>
                      </div>
                    );
                  },
                },
                {
                  key: "sla",
                  header: "SLA",
                  render: (item) => (
                    <span className={item.slaAtRisk ? "text-ember-text" : "text-ink"}>
                      {item.slaAttainment || "—"}
                    </span>
                  ),
                },
                {
                  key: "revenue",
                  header: "Revenue",
                  render: (item) => (
                    <span className="text-body text-ink">{formatMoney(item.revenueMonthMicros)}</span>
                  ),
                },
                {
                  key: "margin",
                  header: "Margin",
                  render: (item) => (
                    <span className="text-body text-ink">{formatMoney(item.marginMonthMicros)}</span>
                  ),
                },
                {
                  key: "renewal",
                  header: "Renewal",
                  render: (item) => (
                    <span className={item.daysToRenewal > 0 && item.daysToRenewal <= 30 ? "text-ember-text" : "text-muted"}>
                      {item.daysToRenewal > 0 ? `${item.daysToRenewal}d` : "—"}
                    </span>
                  ),
                },
                {
                  key: "nextDue",
                  header: "Next due",
                  render: (item) => (
                    <span className="text-body-small text-muted">{item.nextDue}</span>
                  ),
                },
                {
                  key: "flags",
                  header: "",
                  render: (item) => (
                    <div className="flex gap-1">
                      {item.flags.includes("renewal_soon") && (
                        <span title="Renewal soon" className="text-ember-text"><Clock size={14} /></span>
                      )}
                      {item.flags.includes("approval_waiting") && (
                        <span title="Waiting for approval" className="text-muted"><AlertTriangle size={14} /></span>
                      )}
                    </div>
                  ),
                },
                {
                  key: "action",
                  header: "",
                  render: (item) => (
                    <button
                      onClick={() => router.push(`/engagements/${item.engagementId}`)}
                      className="text-muted hover:text-ink"
                    >
                      <ChevronRight size={16} />
                    </button>
                  ),
                },
              ]}
              data={portfolio.rows}
              keyField="engagementId"
              onRowClick={(item) => router.push(`/engagements/${item.engagementId}`)}
            />
          </div>

          {/* Mobile/Tablet list */}
          <div className="lg:hidden">
            <ListRowGroup>
              {portfolio.rows.map((row) => {
                const engagement = getEngagement(row.engagementId);
                return (
                  <ListRow
                    key={row.engagementId}
                    title={engagement?.name || row.engagementId}
                    meta={`${engagement?.clientName} · ${formatMoney(row.revenueMonthMicros)}`}
                    trailing={
                      <div className="flex items-center gap-2">
                        {row.criteriaTotal > 0 && (
                          <span className="text-body-small text-muted">{row.criteriaMet}/{row.criteriaTotal}</span>
                        )}
                        <Badge tone={healthTone[row.health] || "neutral"}>{row.health}</Badge>
                      </div>
                    }
                    onClick={() => router.push(`/engagements/${row.engagementId}`)}
                  />
                );
              })}
            </ListRowGroup>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
