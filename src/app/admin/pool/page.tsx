"use client";

import { useState, useEffect } from "react";
import { Server, AlertTriangle } from "lucide-react";
import { AdminShell } from "@/components/shell/AdminShell";
import { Card, SectionHeader, Badge, Button, DataTable, Modal, ModalFooter } from "@/components/ui";
import { poolNodes } from "@/lib/mock";

export default function AdminPoolPage() {
  const [showDrain, setShowDrain] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const stateTone: Record<string, "healthy" | "alert" | "neutral" | "promoted"> = {
    ready: "healthy",
    busy: "promoted",
    draining: "neutral",
    cordoned: "neutral",
    failed: "alert",
  };

  const getHeartbeatAge = (lastHeartbeat: string) => {
    if (!now) return "—";
    const diff = now.getTime() - new Date(lastHeartbeat).getTime();
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ago`;
  };

  const isStale = (lastHeartbeat: string) => {
    if (!now) return false;
    const diff = now.getTime() - new Date(lastHeartbeat).getTime();
    return diff > 2 * 60 * 1000; // 2 minutes
  };

  const handleDrain = (nodeId: string) => {
    setSelectedNode(nodeId);
    setShowDrain(true);
    setReason("");
  };

  return (
    <AdminShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-heading-page text-ink">Pool nodes</h1>
          <p className="text-body text-muted mt-1">
            Revamak shared GPU pool infrastructure
          </p>
        </div>

        <Card>
          <SectionHeader title="Nodes" subtitle={`${poolNodes.length} nodes across all regions`} />
          <DataTable
            columns={[
              {
                key: "node",
                header: "Node",
                render: (item) => (
                  <div className="flex items-center gap-2">
                    <Server size={16} className="text-muted" />
                    <span className="text-body-strong text-ink font-mono">{item.id}</span>
                  </div>
                ),
              },
              { key: "region", header: "Region" },
              {
                key: "gpu",
                header: "GPU",
                render: (item) => (
                  <span className="text-body text-ink">{item.gpuType} × {item.gpuCount}</span>
                ),
              },
              {
                key: "state",
                header: "State",
                render: (item) => (
                  <Badge tone={stateTone[item.state]}>{item.state}</Badge>
                ),
              },
              {
                key: "tenant",
                header: "Tenant",
                render: (item) => (
                  <span className="text-body text-muted">{item.tenantWorkspace || "—"}</span>
                ),
              },
              {
                key: "heartbeat",
                header: "Heartbeat",
                render: (item) => (
                  <span className={`text-body-small ${isStale(item.lastHeartbeat) ? "text-ember-text" : "text-muted"}`}>
                    {getHeartbeatAge(item.lastHeartbeat)}
                    {isStale(item.lastHeartbeat) && (
                      <AlertTriangle size={12} className="inline ml-1" />
                    )}
                  </span>
                ),
              },
              {
                key: "actions",
                header: "",
                render: (item) => item.state !== "draining" && item.state !== "failed" && (
                  <Button variant="secondary" size="small" onClick={() => handleDrain(item.id)}>
                    Drain
                  </Button>
                ),
              },
            ]}
            data={poolNodes}
            keyField="id"
          />
        </Card>
      </div>

      {/* Drain Modal */}
      <Modal
        open={showDrain}
        onClose={() => setShowDrain(false)}
        title="Drain node"
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            Draining <code className="font-mono bg-panel px-1 py-0.5 rounded">{selectedNode}</code> will prevent new workloads and wait for existing ones to complete.
          </p>
          <div>
            <label className="text-body-small text-muted block mb-1">Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you draining this node?"
              rows={3}
              className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
            />
          </div>
        </div>
        <ModalFooter onCancel={() => setShowDrain(false)}>
          <Button variant="primary" disabled={reason.length < 10}>
            Drain node
          </Button>
        </ModalFooter>
      </Modal>
    </AdminShell>
  );
}
