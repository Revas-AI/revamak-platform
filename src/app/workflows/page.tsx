"use client";

import { useState, useEffect } from "react";
import { Rocket, TrendingDown, ShieldCheck, Users, Clock, CheckCircle, ChevronRight, Search, Route } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button } from "@/components/ui";
import { workflows, type Workflow, type WorkflowCategory, type WorkflowProgress } from "@/lib/mock";
import Link from "next/link";

const categoryLabels: Record<WorkflowCategory, string> = {
  "getting-started": "Getting Started",
  "optimization": "Optimization",
  "security": "Security",
  "fde": "Forward Deployed",
};

const categoryIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Rocket,
  TrendingDown,
  ShieldCheck,
  Users,
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-healthy/10 text-healthy",
  intermediate: "bg-ember-text/10 text-ember-text",
  advanced: "bg-ember/10 text-ember",
};

function WorkflowCard({ workflow, progress }: { workflow: Workflow; progress?: WorkflowProgress }) {
  const completedSteps = progress?.completedSteps.length || 0;
  const totalSteps = workflow.steps.length;
  const progressPct = (completedSteps / totalSteps) * 100;
  const isCompleted = progress?.completedAt != null;
  const isInProgress = progress && !isCompleted;

  const IconComponent = categoryIcons[workflow.icon] || Route;

  return (
    <Link href={`/workflows/${workflow.id}`}>
      <Card className="cursor-pointer hover:bg-panel/50 transition-colors h-full">
        <div className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-ember-tint flex items-center justify-center flex-shrink-0">
              <IconComponent size={24} className="text-ember" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-body-strong text-ink">{workflow.title}</h3>
                {isCompleted && (
                  <CheckCircle size={18} className="text-healthy flex-shrink-0" />
                )}
              </div>
              <p className="text-body-small text-muted mt-1 line-clamp-2">{workflow.description}</p>
            </div>
          </div>

          {/* Progress bar for in-progress workflows */}
          {isInProgress && (
            <div className="mt-4">
              <div className="h-1.5 bg-panel rounded-full overflow-hidden">
                <div
                  className="h-full bg-healthy transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-body-small text-muted mt-1.5">
                {completedSteps} of {totalSteps} steps completed
              </p>
            </div>
          )}

          {/* Metadata row */}
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${difficultyColors[workflow.difficulty]}`}>
              {workflow.difficulty}
            </span>
            <span className="text-body-small text-muted flex items-center gap-1">
              <Clock size={12} />
              {workflow.estimatedTime}
            </span>
            <span className="text-body-small text-muted">
              {workflow.steps.length} steps
            </span>
          </div>

          {/* Action indicator */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-body-small text-ember-text">
              {isCompleted ? "Review workflow" : isInProgress ? "Continue" : "Start workflow"}
            </span>
            <ChevronRight size={16} className="text-muted" />
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default function WorkflowsPage() {
  const [activeCategory, setActiveCategory] = useState<WorkflowCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [progressData, setProgressData] = useState<WorkflowProgress[]>([]);

  // Load progress from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("workflow-progress");
    if (stored) {
      try {
        setProgressData(JSON.parse(stored));
      } catch {
        // Invalid JSON, ignore
      }
    }
  }, []);

  const categories: (WorkflowCategory | "all")[] = ["all", "getting-started", "optimization", "security", "fde"];

  const filteredWorkflows = workflows.filter((w) => {
    const matchesCategory = activeCategory === "all" || w.category === activeCategory;
    const matchesSearch = searchQuery === "" ||
      w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getProgress = (workflowId: string) => progressData.find((p) => p.workflowId === workflowId);

  const stats = {
    total: workflows.length,
    inProgress: progressData.filter((p) => !p.completedAt).length,
    completed: progressData.filter((p) => p.completedAt).length,
  };

  return (
    <AppShell section="LEARN" title="Workflows">
      <div className="space-y-6">
        {/* Hero Section */}
        <Card>
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-heading-section text-ink mb-2">Guided Workflows</h1>
                <p className="text-body text-muted max-w-xl">
                  Step-by-step guides to help you accomplish common tasks. Each workflow walks you through
                  the process with tips and best practices.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center px-4">
                  <p className="text-number-large text-ink">{stats.total}</p>
                  <p className="text-body-small text-muted">Total</p>
                </div>
                {stats.inProgress > 0 && (
                  <div className="text-center px-4 border-l border-line">
                    <p className="text-number-large text-ember-text">{stats.inProgress}</p>
                    <p className="text-body-small text-muted">In Progress</p>
                  </div>
                )}
                {stats.completed > 0 && (
                  <div className="text-center px-4 border-l border-line">
                    <p className="text-number-large text-healthy">{stats.completed}</p>
                    <p className="text-body-small text-muted">Completed</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-sm text-body-small transition-colors ${
                  activeCategory === cat
                    ? "bg-ember text-white"
                    : "bg-panel text-muted hover:text-ink"
                }`}
              >
                {cat === "all" ? "All" : categoryLabels[cat]}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="sm:ml-auto relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-9 pr-3 w-full sm:w-64 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
            />
          </div>
        </div>

        {/* Workflow grid */}
        {filteredWorkflows.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWorkflows.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                progress={getProgress(workflow.id)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <div className="p-12 text-center">
              <Route size={48} className="mx-auto text-muted mb-4" />
              <p className="text-body-strong text-ink mb-2">No workflows found</p>
              <p className="text-body-small text-muted">
                {searchQuery
                  ? `No workflows match "${searchQuery}"`
                  : "No workflows in this category"}
              </p>
            </div>
          </Card>
        )}

        {/* Quick start section */}
        {activeCategory === "all" && searchQuery === "" && (
          <Card>
            <SectionHeader
              title="Recommended for you"
              subtitle="Start here if you're new to Revamak"
            />
            <div className="p-4 space-y-3">
              {workflows.slice(0, 2).map((workflow) => {
                const progress = getProgress(workflow.id);
                const IconComponent = categoryIcons[workflow.icon] || Route;
                return (
                  <Link key={workflow.id} href={`/workflows/${workflow.id}`}>
                    <div className="flex items-center gap-4 p-3 bg-panel rounded-sm hover:bg-card transition-colors cursor-pointer">
                      <div className="w-10 h-10 rounded-full bg-ember-tint flex items-center justify-center">
                        <IconComponent size={20} className="text-ember" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-body-strong text-ink">{workflow.title}</p>
                        <p className="text-body-small text-muted truncate">{workflow.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {progress?.completedAt ? (
                          <Badge tone="healthy">Completed</Badge>
                        ) : progress ? (
                          <Badge tone="neutral">In Progress</Badge>
                        ) : null}
                        <ChevronRight size={16} className="text-muted" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
