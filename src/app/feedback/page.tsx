"use client";

import { useState, useRef } from "react";
import { MessageCircle, ThumbsUp, ThumbsDown, Filter, TrendingUp, TrendingDown, Minus, Eye, Check, X, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, StatGrid, Modal, ModalFooter, DataTable } from "@/components/ui";
import {
  feedbackStats,
  feedbackByEndpoint,
  recentFeedback,
  availableEndpoints,
  type FeedbackItem,
  type FeedbackSummary
} from "@/lib/mock";

const statusColors: Record<string, { bg: string; text: string }> = {
  new: { bg: "bg-ember-tint", text: "text-ember-text" },
  reviewed: { bg: "bg-healthy-tint", text: "text-healthy" },
  actioned: { bg: "bg-healthy/20", text: "text-healthy" },
  dismissed: { bg: "bg-panel", text: "text-muted" },
};

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
  if (trend === "up") return <TrendingUp size={14} className="text-healthy" />;
  if (trend === "down") return <TrendingDown size={14} className="text-ember" />;
  return <Minus size={14} className="text-muted" />;
};

export default function FeedbackPage() {
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [filterEndpoint, setFilterEndpoint] = useState<string>("all");
  const [filterRating, setFilterRating] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [highlightFeedback, setHighlightFeedback] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  // Filter feedback items
  const filteredFeedback = recentFeedback.filter(fb => {
    if (filterEndpoint !== "all" && fb.endpoint !== filterEndpoint) return false;
    if (filterRating !== "all" && fb.rating !== filterRating) return false;
    if (filterStatus !== "all" && fb.status !== filterStatus) return false;
    return true;
  });

  const handleViewFeedback = (endpoint: string) => {
    setFilterEndpoint(endpoint);
    setFilterRating("all");
    setFilterStatus("all");
    setHighlightFeedback(true);
    setTimeout(() => {
      feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    setTimeout(() => {
      setHighlightFeedback(false);
    }, 2000);
  };

  const handleMarkReviewed = () => {
    // In real app, would update the feedback status
    setSelectedFeedback(null);
  };

  const negativeCount = recentFeedback.filter(f => f.rating === "negative").length;
  const newCount = recentFeedback.filter(f => f.status === "new").length;

  return (
    <AppShell
      section="OPERATE"
      title="Feedback Collection"
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={feedbackStats} />

        {/* Quick actions */}
        <div className="flex gap-3">
          <Button
            variant={filterRating === "negative" ? "primary" : "secondary"}
            icon={ThumbsDown}
            onClick={() => {
              setFilterEndpoint("all");
              setFilterRating("negative");
              setFilterStatus("all");
              handleViewFeedback("all");
            }}
          >
            {negativeCount} negative
          </Button>
          <Button
            variant={filterStatus === "new" ? "primary" : "secondary"}
            icon={AlertCircle}
            onClick={() => {
              setFilterEndpoint("all");
              setFilterRating("all");
              setFilterStatus("new");
              handleViewFeedback("all");
            }}
          >
            {newCount} needs review
          </Button>
        </div>

        {/* Summary by endpoint */}
        <Card>
          <SectionHeader
            title="Feedback by Endpoint"
            subtitle="Positive rates and common issues"
          />
          <DataTable
            keyField="endpoint"
            columns={[
              {
                key: "endpoint",
                header: "Endpoint",
                className: "w-40",
                render: (row: FeedbackSummary) => <span className="text-body-strong text-ink">{row.endpoint}</span>
              },
              {
                key: "totalFeedback",
                header: "Total",
                className: "text-right w-24",
                render: (row: FeedbackSummary) => <span className="text-number-medium text-ink">{row.totalFeedback.toLocaleString()}</span>
              },
              {
                key: "positiveRate",
                header: "Positive",
                className: "w-28",
                render: (row: FeedbackSummary) => (
                  <div className="flex items-center gap-2">
                    <span className={`text-number-medium ${row.positiveRate >= 90 ? "text-healthy" : row.positiveRate < 85 ? "text-ember" : "text-ink"}`}>
                      {row.positiveRate}%
                    </span>
                    <TrendIcon trend={row.trend} />
                  </div>
                )
              },
              {
                key: "topIssues",
                header: "Top Issues",
                render: (row: FeedbackSummary) => (
                  <div className="flex gap-1 flex-wrap">
                    {row.topIssues.slice(0, 2).map((issue: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 bg-panel rounded text-body-small text-muted">{issue}</span>
                    ))}
                  </div>
                )
              },
              {
                key: "actions",
                header: "",
                className: "text-right w-32",
                render: (row: FeedbackSummary) => (
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewFeedback(row.endpoint);
                    }}
                  >
                    View feedback
                  </Button>
                )
              }
            ]}
            data={feedbackByEndpoint}
          />
        </Card>

        {/* Recent feedback */}
        <div ref={feedbackRef}>
          <Card className={highlightFeedback ? "ring-2 ring-ember transition-all" : "transition-all"}>
            <SectionHeader
              title="Recent Feedback"
              subtitle={`${filteredFeedback.length} items${filterEndpoint !== "all" ? ` for ${filterEndpoint}` : ""}`}
            />

            {/* Filters */}
            <div className="px-4 pb-4 flex gap-3 items-center border-b border-line">
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-muted" />
                <span className="text-body-small text-muted">Filters:</span>
              </div>

              <select
                value={filterEndpoint}
                onChange={(e) => setFilterEndpoint(e.target.value)}
                className="h-8 px-2 bg-card border border-line rounded text-body-small text-ink"
              >
                <option value="all">All endpoints</option>
                {availableEndpoints.map(ep => (
                  <option key={ep} value={ep}>{ep}</option>
                ))}
              </select>

              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="h-8 px-2 bg-card border border-line rounded text-body-small text-ink"
              >
                <option value="all">All ratings</option>
                <option value="positive">Positive</option>
                <option value="negative">Negative</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-8 px-2 bg-card border border-line rounded text-body-small text-ink"
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
                <option value="actioned">Actioned</option>
                <option value="dismissed">Dismissed</option>
              </select>

              {(filterEndpoint !== "all" || filterRating !== "all" || filterStatus !== "all") && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => {
                    setFilterEndpoint("all");
                    setFilterRating("all");
                    setFilterStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>

            {filteredFeedback.length > 0 ? (
              <DataTable
                keyField="id"
                columns={[
                  {
                    key: "rating",
                    header: "",
                    className: "w-8",
                    render: (row: FeedbackItem) => (
                      row.rating === "positive"
                        ? <ThumbsUp size={16} className="text-healthy" />
                        : <ThumbsDown size={16} className="text-ember" />
                    )
                  },
                  {
                    key: "endpoint",
                    header: "Endpoint",
                    className: "w-36",
                    render: (row: FeedbackItem) => <span className="text-body text-ink">{row.endpoint}</span>
                  },
                  {
                    key: "timestamp",
                    header: "Time",
                    className: "w-24",
                    render: (row: FeedbackItem) => <span className="text-body-small text-muted">{row.timestamp}</span>
                  },
                  {
                    key: "input",
                    header: "Input",
                    render: (row: FeedbackItem) => (
                      <span className="text-body-small text-muted truncate max-w-[200px] block" title={row.input}>
                        {row.input.length > 40 ? row.input.slice(0, 40) + "..." : row.input}
                      </span>
                    )
                  },
                  {
                    key: "tags",
                    header: "Tags",
                    className: "w-40",
                    render: (row: FeedbackItem) => (
                      <div className="flex gap-1">
                        {row.tags.slice(0, 2).map((tag: string, i: number) => (
                          <span key={i} className="px-1.5 py-0.5 bg-panel rounded text-label-mono text-muted">{tag}</span>
                        ))}
                      </div>
                    )
                  },
                  {
                    key: "status",
                    header: "Status",
                    className: "w-24",
                    render: (row: FeedbackItem) => (
                      <span className={`px-2 py-0.5 rounded text-body-small font-medium ${statusColors[row.status].bg} ${statusColors[row.status].text}`}>
                        {row.status}
                      </span>
                    )
                  },
                  {
                    key: "actions",
                    header: "",
                    className: "text-right w-24",
                    render: (row: FeedbackItem) => (
                      <Button
                        variant="secondary"
                        size="small"
                        icon={Eye}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFeedback(row);
                        }}
                      >
                        Review
                      </Button>
                    )
                  }
                ]}
                data={filteredFeedback}
                onRowClick={(row) => setSelectedFeedback(row)}
              />
            ) : (
              <div className="p-8 text-center">
                <MessageCircle size={32} className="mx-auto text-muted mb-2" />
                <p className="text-body text-muted">No feedback matching filters</p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Feedback Detail Modal */}
      <Modal
        open={!!selectedFeedback}
        onClose={() => setSelectedFeedback(null)}
        title="Review Feedback"
      >
        {selectedFeedback && (
          <div className="space-y-6">
            {/* Rating and status header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedFeedback.rating === "positive" ? (
                  <div className="flex items-center gap-2 text-healthy">
                    <ThumbsUp size={20} />
                    <span className="text-body-strong">Positive feedback</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-ember">
                    <ThumbsDown size={20} />
                    <span className="text-body-strong">Negative feedback</span>
                  </div>
                )}
              </div>
              <span className={`px-3 py-1 rounded text-body font-medium ${statusColors[selectedFeedback.status].bg} ${statusColors[selectedFeedback.status].text}`}>
                {selectedFeedback.status}
              </span>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-small text-muted">Endpoint</p>
                <p className="text-body-strong text-ink">{selectedFeedback.endpoint}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Prompt</p>
                <p className="text-body-strong text-ink">{selectedFeedback.promptName}</p>
              </div>
              <div>
                <p className="text-body-small text-muted">Time</p>
                <p className="text-body text-ink">{selectedFeedback.timestamp}</p>
              </div>
              {selectedFeedback.userId && (
                <div>
                  <p className="text-body-small text-muted">User</p>
                  <p className="text-body text-ink">{selectedFeedback.userId}</p>
                </div>
              )}
            </div>

            {/* Input */}
            <div>
              <p className="text-label-mono text-muted mb-2">INPUT</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <p className="text-body text-ink whitespace-pre-wrap">{selectedFeedback.input}</p>
                </div>
              </Card>
            </div>

            {/* Output */}
            <div>
              <p className="text-label-mono text-muted mb-2">OUTPUT</p>
              <Card className="bg-panel">
                <div className="p-4">
                  <p className="text-body text-ink whitespace-pre-wrap font-mono text-sm">{selectedFeedback.output}</p>
                </div>
              </Card>
            </div>

            {/* User comment */}
            {selectedFeedback.comment && (
              <div>
                <p className="text-label-mono text-muted mb-2">USER COMMENT</p>
                <Card className={selectedFeedback.rating === "negative" ? "border-ember/30 bg-ember/5" : "border-healthy/30 bg-healthy/5"}>
                  <div className="p-4">
                    <p className="text-body text-ink">{selectedFeedback.comment}</p>
                  </div>
                </Card>
              </div>
            )}

            {/* Tags */}
            <div>
              <p className="text-label-mono text-muted mb-2">TAGS</p>
              <div className="flex gap-2 flex-wrap">
                {selectedFeedback.tags.map((tag: string, i: number) => (
                  <span key={i} className="px-2 py-1 bg-panel rounded text-body-small text-ink">{tag}</span>
                ))}
              </div>
            </div>

            {/* Previous review info */}
            {selectedFeedback.reviewer && (
              <div className="p-4 bg-panel rounded-sm border-l-2 border-healthy">
                <p className="text-body-small text-muted mb-1">Reviewed by {selectedFeedback.reviewer}</p>
                {selectedFeedback.actionTaken && (
                  <p className="text-body text-ink">Action: {selectedFeedback.actionTaken}</p>
                )}
              </div>
            )}

            {/* Action form for new items */}
            {selectedFeedback.status === "new" && (
              <div>
                <p className="text-label-mono text-muted mb-2">TAKE ACTION</p>
                <div className="space-y-3">
                  <select className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink">
                    <option value="">Select action...</option>
                    <option value="add-training">Add to training examples</option>
                    <option value="update-prompt">Flag for prompt update</option>
                    <option value="create-ticket">Create engineering ticket</option>
                    <option value="dismiss">Dismiss (not actionable)</option>
                  </select>
                  <textarea
                    placeholder="Add notes about this feedback..."
                    className="w-full h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter onCancel={() => setSelectedFeedback(null)}>
          {selectedFeedback?.status === "new" && (
            <>
              <Button
                variant="secondary"
                icon={X}
                onClick={() => setSelectedFeedback(null)}
              >
                Dismiss
              </Button>
              <Button
                variant="primary"
                icon={Check}
                onClick={handleMarkReviewed}
              >
                Mark reviewed
              </Button>
            </>
          )}
          {selectedFeedback?.status !== "new" && (
            <Button variant="secondary" onClick={() => setSelectedFeedback(null)}>Close</Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
