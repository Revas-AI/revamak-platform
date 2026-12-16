"use client";

import { useState } from "react";
import { AlertTriangle, Plus, Clock, User, CheckCircle, XCircle, AlertCircle, MessageSquare, FileText } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, Modal, ModalFooter, DataTable } from "@/components/ui";
import { incidentStats, incidents, availableEndpoints, type Incident } from "@/lib/mock";

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  open: { color: "text-ember", bg: "bg-ember/10", label: "Open" },
  investigating: { color: "text-ember-text", bg: "bg-ember-tint", label: "Investigating" },
  mitigated: { color: "text-healthy", bg: "bg-healthy-tint", label: "Mitigated" },
  resolved: { color: "text-healthy", bg: "bg-healthy/10", label: "Resolved" },
};

const severityConfig: Record<string, { color: string; bg: string }> = {
  critical: { color: "text-ember", bg: "bg-ember/10" },
  high: { color: "text-ember-text", bg: "bg-ember-tint" },
  medium: { color: "text-muted", bg: "bg-panel" },
  low: { color: "text-subtle", bg: "bg-panel" },
};

export default function IncidentsPage() {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [showNewIncident, setShowNewIncident] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [newComment, setNewComment] = useState("");

  const openIncidents = incidents.filter(i => i.status !== "resolved");
  const resolvedIncidents = incidents.filter(i => i.status === "resolved");

  const filteredIncidents = filterStatus === "all"
    ? incidents
    : filterStatus === "open"
    ? openIncidents
    : resolvedIncidents;

  const handleAddComment = () => {
    if (newComment.trim() && selectedIncident) {
      // In a real app, this would update the incident timeline
      setNewComment("");
    }
  };

  return (
    <AppShell
      section="OPERATE"
      title="Incidents"
      action={{ label: "Create incident", icon: Plus, onClick: () => setShowNewIncident(true) }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={incidentStats} />

        {/* Filter tabs */}
        <div className="flex gap-2">
          <Button
            variant={filterStatus === "all" ? "primary" : "secondary"}
            size="small"
            onClick={() => setFilterStatus("all")}
          >
            All ({incidents.length})
          </Button>
          <Button
            variant={filterStatus === "open" ? "primary" : "secondary"}
            size="small"
            onClick={() => setFilterStatus("open")}
          >
            Open ({openIncidents.length})
          </Button>
          <Button
            variant={filterStatus === "resolved" ? "primary" : "secondary"}
            size="small"
            onClick={() => setFilterStatus("resolved")}
          >
            Resolved ({resolvedIncidents.length})
          </Button>
        </div>

        {/* Incidents list */}
        <Card>
          <SectionHeader
            title="Incidents"
            subtitle="Track and resolve production issues"
          />
          <div className="divide-y divide-line">
            {filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                className="p-4 hover:bg-panel/50 cursor-pointer transition-colors"
                onClick={() => setSelectedIncident(incident)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-body-small font-medium ${severityConfig[incident.severity].bg} ${severityConfig[incident.severity].color}`}>
                        {incident.severity}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusConfig[incident.status].bg} ${statusConfig[incident.status].color}`}>
                        {statusConfig[incident.status].label}
                      </span>
                      {incident.slaBreach && (
                        <span className="px-2 py-0.5 rounded text-body-small font-medium bg-ember/10 text-ember">
                          SLA Breach
                        </span>
                      )}
                    </div>
                    <h3 className="text-body-strong text-ink">{incident.title}</h3>
                    <p className="text-body-small text-muted mt-1">{incident.description}</p>
                    <div className="flex gap-4 mt-2 text-body-small text-muted">
                      {incident.endpoint && <span>Endpoint: {incident.endpoint}</span>}
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        Started: {incident.startedAt}
                      </span>
                      {incident.assignee && (
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {incident.assignee}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button variant="secondary" size="small">View</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Incident Detail Modal */}
      <Modal
        open={!!selectedIncident}
        onClose={() => setSelectedIncident(null)}
        title={selectedIncident?.title || "Incident"}
      >
        {selectedIncident && (
          <div className="space-y-6">
            {/* Status bar */}
            <div className="flex items-center justify-between p-4 bg-panel rounded-sm">
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded text-body font-medium ${severityConfig[selectedIncident.severity].bg} ${severityConfig[selectedIncident.severity].color}`}>
                  {selectedIncident.severity.toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded text-body font-medium ${statusConfig[selectedIncident.status].bg} ${statusConfig[selectedIncident.status].color}`}>
                  {statusConfig[selectedIncident.status].label}
                </span>
              </div>
              {selectedIncident.slaBreach && (
                <div className="flex items-center gap-2 text-ember">
                  <AlertTriangle size={16} />
                  <span className="text-body-strong">SLA Breached</span>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-body-small text-muted">Endpoint</p>
                <p className="text-body-strong text-ink">{selectedIncident.endpoint || "N/A"}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Assignee</p>
                <p className="text-body-strong text-ink">{selectedIncident.assignee || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Started</p>
                <p className="text-body text-ink">{selectedIncident.startedAt}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Resolved</p>
                <p className="text-body text-ink">{selectedIncident.resolvedAt || "Ongoing"}</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="text-label-mono text-muted mb-2">DESCRIPTION</p>
              <p className="text-body text-ink">{selectedIncident.description}</p>
            </div>

            {/* Root cause (if resolved) */}
            {selectedIncident.rootCause && (
              <div>
                <p className="text-label-mono text-muted mb-2">ROOT CAUSE</p>
                <Card className="bg-panel">
                  <div className="p-4">
                    <p className="text-body text-ink">{selectedIncident.rootCause}</p>
                  </div>
                </Card>
              </div>
            )}

            {/* Timeline */}
            <div>
              <p className="text-label-mono text-muted mb-3">TIMELINE</p>
              <div className="space-y-3">
                {selectedIncident.timeline.map((event, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full ${i === 0 ? "bg-ember" : "bg-muted"}`} />
                      {i < selectedIncident.timeline.length - 1 && (
                        <div className="w-px h-full bg-line" />
                      )}
                    </div>
                    <div className="flex-1 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-body-small text-muted">{event.time}</span>
                        {event.user && (
                          <span className="text-body-small text-ink">· {event.user}</span>
                        )}
                      </div>
                      <p className="text-body text-ink">{event.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add comment */}
            {selectedIncident.status !== "resolved" && (
              <div>
                <p className="text-label-mono text-muted mb-2">ADD UPDATE</p>
                <div className="flex gap-2">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a status update or comment..."
                    className="flex-1 h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  <Button variant="secondary" size="small" icon={MessageSquare} onClick={handleAddComment}>
                    Add comment
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
        <ModalFooter onCancel={() => setSelectedIncident(null)}>
          {selectedIncident?.status !== "resolved" && (
            <>
              <select className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="">Change status...</option>
                <option value="investigating">Investigating</option>
                <option value="mitigated">Mitigated</option>
                <option value="resolved">Resolved</option>
              </select>
              <Button variant="primary" icon={CheckCircle}>
                Resolve incident
              </Button>
            </>
          )}
          {selectedIncident?.status === "resolved" && (
            <Button variant="secondary" icon={FileText}>
              Create post-mortem
            </Button>
          )}
          <Button variant="secondary" onClick={() => setSelectedIncident(null)}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* New Incident Modal */}
      <Modal open={showNewIncident} onClose={() => setShowNewIncident(false)} title="Create Incident">
        <div className="space-y-6">
          <div>
            <label className="text-body-small text-muted block mb-2">Title</label>
            <input
              type="text"
              placeholder="Brief description of the incident"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Description</label>
            <textarea
              placeholder="What is happening? What is the impact?"
              className="w-full h-24 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-body-small text-muted block mb-2">Severity</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="text-body-small text-muted block mb-2">Affected endpoint</label>
              <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                <option value="">Select endpoint...</option>
                {availableEndpoints.map(ep => (
                  <option key={ep} value={ep}>{ep}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-body-small text-muted block mb-2">Assign to</label>
            <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
              <option value="">Unassigned</option>
              <option value="sarah">Sarah Chen</option>
              <option value="mike">Mike Johnson</option>
              <option value="alex">Alex Kim</option>
              <option value="lisa">Lisa Wang</option>
            </select>
          </div>

          <div className="p-4 bg-ember-tint border border-ember/20 rounded-sm">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-ember-text mt-0.5" />
              <div>
                <p className="text-body-strong text-ember-text">Notifications will be sent</p>
                <p className="text-body-small text-muted mt-1">
                  Creating this incident will notify the on-call team via Slack and PagerDuty.
                </p>
              </div>
            </div>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowNewIncident(false)}>
          <Button variant="ember" onClick={() => setShowNewIncident(false)}>Create incident</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
