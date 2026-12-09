"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FileText, Download } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup } from "@/components/ui";
import { clientReports } from "@/lib/mock";

export default function ClientReportsPage() {
  const router = useRouter();

  // Client-side date
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    if (!now) return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays < 1) return "Today";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const kindLabel: Record<string, string> = {
    pilot: "Pilot report",
    monthly_review: "Monthly review",
    incident_update: "Incident update",
    post_incident: "Post-incident",
    security_pack: "Security pack",
  };

  return (
    <AppShell section="CLIENT" title="Reports">
      <div className="space-y-6">
        <Card>
          <SectionHeader title="Shared reports" subtitle="Reports shared with your organization" />

          <ListRowGroup>
            {clientReports.map((report) => (
              <ListRow
                key={report.id}
                title={report.title}
                meta={`${kindLabel[report.kind] || report.kind} · ${formatRelativeTime(report.sharedAt)}`}
                leading={
                  <div className="w-10 h-10 rounded-sm bg-panel flex items-center justify-center">
                    <FileText size={18} className="text-muted" />
                  </div>
                }
                trailing={
                  <div className="flex items-center gap-2">
                    {report.signedOff ? (
                      <Badge tone="healthy">Signed off</Badge>
                    ) : (
                      <Badge tone="promoted">Needs sign-off</Badge>
                    )}
                    <Button
                      variant="secondary"
                      size="small"
                      icon={Download}
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log("Download PDF:", report.id);
                      }}
                    >
                      PDF
                    </Button>
                  </div>
                }
                onClick={() => router.push(`/client/reports/${report.id}`)}
              />
            ))}
          </ListRowGroup>

          {clientReports.length === 0 && (
            <p className="text-body text-muted py-8 text-center">
              No reports have been shared with you yet.
            </p>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
