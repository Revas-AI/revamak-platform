"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Building2, User, ChevronRight } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, Badge } from "@/components/ui";
import { adminWorkspaces } from "@/lib/mock";

export default function AdminSearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filteredWorkspaces = adminWorkspaces.filter(ws =>
    ws.name.toLowerCase().includes(query.toLowerCase()) ||
    ws.slug.toLowerCase().includes(query.toLowerCase()) ||
    ws.ownerEmail.toLowerCase().includes(query.toLowerCase()) ||
    ws.id.toLowerCase().includes(query.toLowerCase())
  );

  const statusTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    active: "healthy",
    past_due: "alert",
    suspended: "alert",
    sandbox: "neutral",
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && filteredWorkspaces.length > 0) {
      router.push(`/admin/workspaces/${filteredWorkspaces[0].id}`);
    }
  };

  return (
    <AdminShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Search</h1>
          <p className="text-body text-muted mt-1">
            Find workspaces by name, slug, ID, or owner email
          </p>
        </div>

        {/* Search input */}
        <div className="flex items-center h-12 px-4 bg-card border border-line rounded-sm">
          <Search size={20} className="text-muted mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Email, slug, workspace ID, or Stripe customer ID..."
            className="flex-1 bg-transparent text-body text-ink placeholder:text-muted outline-none"
            autoFocus
          />
        </div>

        {/* Results */}
        {query && (
          <Card>
            <p className="text-label-mono text-muted mb-3">WORKSPACES</p>
            {filteredWorkspaces.length > 0 ? (
              <div className="space-y-2">
                {filteredWorkspaces.map(ws => (
                  <button
                    key={ws.id}
                    onClick={() => router.push(`/admin/workspaces/${ws.id}`)}
                    className="w-full flex items-center justify-between p-3 bg-panel rounded-sm hover:bg-line transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-sm bg-card flex items-center justify-center">
                        <Building2 size={20} className="text-muted" />
                      </div>
                      <div>
                        <p className="text-body-strong text-ink">{ws.name}</p>
                        <p className="text-body-small text-muted">{ws.slug} · {ws.ownerEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={statusTone[ws.status]}>{ws.status}</Badge>
                      <Badge tone="neutral">{ws.plan}</Badge>
                      <ChevronRight size={16} className="text-muted" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-body text-muted py-4 text-center">
                No workspaces found for "{query}"
              </p>
            )}
          </Card>
        )}

        {!query && (
          <Card>
            <div className="py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-muted" />
              <p className="text-body text-muted">Start typing to search</p>
              <p className="text-body-small text-muted mt-1">
                Press Enter to open the first result
              </p>
            </div>
          </Card>
        )}
      </div>
    </AdminShell>
  );
}
