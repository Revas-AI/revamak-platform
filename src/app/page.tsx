"use client";

import { useRouter } from "next/navigation";
import { Plus, BookOpen, ArrowRight, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, StatGrid, Badge, Button, ListRow, ListRowGroup, DataTable, EmptyState } from "@/components/ui";
import { CostLineChart } from "@/components/charts";
import { useShowEmpty } from "@/components/dev";
import {
  overviewStats,
  costSeries,
  costPromotions,
  promotedConfigs,
  recentSweeps,
} from "@/lib/mock";

export default function OverviewPage() {
  const isEmpty = useShowEmpty();
  const router = useRouter();

  const handleNewSweep = () => {
    router.push("/sweeps?new=true");
  };

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Overview"
        action={{ label: "New sweep", icon: Plus, onClick: handleNewSweep }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={SlidersHorizontal}
            title="No sweeps yet"
            description="Sweeps find the cheapest model config that meets your latency and quality gates. Run your first sweep to start optimizing."
            action={{
              label: "Create your first sweep",
              icon: Plus,
              onClick: handleNewSweep,
            }}
            secondaryAction={{
              label: "Learn how sweeps work",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Overview"
      action={{ label: "New sweep", icon: Plus, onClick: handleNewSweep }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={overviewStats} useShortLabels />

        {/* Desktop/Tablet: Cost chart + Promoted configs side by side */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
          {/* Cost per 1M tokens chart */}
          <Card className="xl:col-span-2">
            <SectionHeader
              title="Cost per 1M tokens"
              subtitle="All endpoints · ember dots mark promoted configs"
              trailing={<Badge tone="promoted">−63% in 30 days</Badge>}
            />
            <CostLineChart data={costSeries} promotions={costPromotions} />
            <div className="flex items-baseline gap-2">
              <span className="text-body-strong text-ink">$0.90 → $0.33 per 1M tokens</span>
              <span className="text-body-small text-muted">2 promotions this month</span>
            </div>
          </Card>

          {/* Promoted configs - hidden on phone */}
          <Card className="hidden md:flex">
            <SectionHeader
              title="Promoted configs"
              trailing={
                <Button variant="secondary" icon={BookOpen} onClick={() => router.push("/recipes")}>
                  Open recipes
                </Button>
              }
            />
            <ListRowGroup>
              {promotedConfigs.map((config) => (
                <ListRow
                  key={config.title}
                  title={config.title}
                  meta={config.meta}
                  trailing={
                    <span
                      className={`text-number-medium ${
                        config.hot ? "text-ember-text" : "text-muted"
                      }`}
                    >
                      {config.value}
                    </span>
                  }
                />
              ))}
            </ListRowGroup>
          </Card>
        </div>

        {/* Recent sweeps */}
        <Card>
          <SectionHeader
            title="Recent sweeps"
            trailing={
              <Button variant="secondary" icon={ArrowRight} onClick={() => router.push("/sweeps")}>
                View all
              </Button>
            }
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                { key: "name", header: "Sweep", className: "w-1/3" },
                { key: "best", header: "Best config" },
                { key: "saving", header: "Saving" },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  ),
                },
              ]}
              data={recentSweeps}
              keyField="name"
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {recentSweeps.map((sweep) => (
                <ListRow
                  key={sweep.name}
                  title={sweep.name}
                  meta={`${sweep.best} · ${sweep.saving} · ${sweep.when}`}
                  trailing={<Badge tone={sweep.status.tone}>{sweep.status.label}</Badge>}
                />
              ))}
            </ListRowGroup>
          </div>
        </Card>

        {/* Phone: New sweep button at bottom */}
        <div className="md:hidden">
          <Button variant="ember" icon={Plus} fullWidth onClick={handleNewSweep}>
            New sweep
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
