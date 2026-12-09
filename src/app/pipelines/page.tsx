"use client";

import { Plus, GitBranch } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, ListRow, ListRowGroup, DataTable, EmptyState } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { pipelines } from "@/lib/mock";

export default function PipelinesPage() {
  const isEmpty = useShowEmpty();

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Pipelines"
        action={{ label: "New pipeline", icon: Plus }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={GitBranch}
            title="No pipelines yet"
            description="Pipelines define your model configs as code. Create a pipeline to version, review, and deploy configs with git-like workflows."
            action={{
              label: "Create your first pipeline",
              icon: Plus,
            }}
            secondaryAction={{
              label: "Import from YAML",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Pipelines"
      action={{ label: "New pipeline", icon: Plus }}
    >
      <div className="space-y-6">
        {/* Pipelines list */}
        <Card>
          <SectionHeader
            title="All pipelines"
            subtitle={`${pipelines.length} pipelines`}
          />

          {/* Table for desktop/tablet */}
          <div className="hidden md:block">
            <DataTable
              columns={[
                {
                  key: "name",
                  header: "Pipeline",
                  className: "w-1/4",
                  render: (item) => (
                    <Link href={`/pipelines/${item.name}`} className="text-ember-text hover:underline">
                      {item.name}
                    </Link>
                  ),
                },
                { key: "config", header: "Config" },
                { key: "lastSweep", header: "Last sweep" },
                {
                  key: "status",
                  header: "Status",
                  render: (item) => (
                    <Badge tone={item.status.tone}>{item.status.label}</Badge>
                  ),
                },
              ]}
              data={pipelines}
              keyField="name"
            />
          </div>

          {/* List rows for phone */}
          <div className="md:hidden">
            <ListRowGroup>
              {pipelines.map((pipeline) => (
                <Link key={pipeline.name} href={`/pipelines/${pipeline.name}`}>
                  <ListRow
                    title={pipeline.name}
                    meta={`${pipeline.config} · ${pipeline.lastSweep}`}
                    trailing={<Badge tone={pipeline.status.tone}>{pipeline.status.label}</Badge>}
                  />
                </Link>
              ))}
            </ListRowGroup>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
