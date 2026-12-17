"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Circle,
  Clock,
  Lightbulb,
  Rocket,
  TrendingDown,
  ShieldCheck,
  Users,
  Route,
  ExternalLink,
  PartyPopper,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, Modal, ModalFooter } from "@/components/ui";
import { workflows, type Workflow, type WorkflowStep, type WorkflowProgress } from "@/lib/mock";
import Link from "next/link";

const categoryIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Rocket,
  TrendingDown,
  ShieldCheck,
  Users,
};

function StepIcon({ step, isCompleted, isCurrent }: { step: WorkflowStep; isCompleted: boolean; isCurrent: boolean }) {
  if (isCompleted) {
    return (
      <div className="w-8 h-8 rounded-full bg-healthy flex items-center justify-center">
        <CheckCircle size={18} className="text-white" />
      </div>
    );
  }
  if (isCurrent) {
    return (
      <div className="w-8 h-8 rounded-full bg-ember flex items-center justify-center">
        <span className="text-white text-body-strong">•</span>
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full border-2 border-line flex items-center justify-center">
      <Circle size={8} className="text-muted" />
    </div>
  );
}

function StepContent({
  step,
  workflow,
  checklistProgress,
  onCheckChange,
  onComplete,
  onBack,
  isFirstStep,
  isLastStep,
  isCompleted,
}: {
  step: WorkflowStep;
  workflow: Workflow;
  checklistProgress: Record<string, boolean>;
  onCheckChange: (checkId: string, checked: boolean) => void;
  onComplete: () => void;
  onBack: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  isCompleted: boolean;
}) {
  const stepTypeLabels: Record<string, string> = {
    action: "Action",
    check: "Checklist",
    info: "Information",
    decision: "Decision",
  };

  const allChecksCompleted = step.checks
    ? step.checks.every((check) => checklistProgress[check.id])
    : true;

  const canProceed = step.type !== "check" || allChecksCompleted;

  return (
    <div className="space-y-6">
      {/* Step header */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Badge tone="neutral">{stepTypeLabels[step.type]}</Badge>
          {step.estimatedTime && (
            <span className="text-body-small text-muted flex items-center gap-1">
              <Clock size={12} />
              {step.estimatedTime}
            </span>
          )}
          {isCompleted && <Badge tone="healthy">Completed</Badge>}
        </div>
        <h2 className="text-heading-section text-ink">{step.title}</h2>
        <p className="text-body text-muted mt-2">{step.description}</p>
      </div>

      {/* Step content */}
      {step.content && (
        <div className="p-4 bg-panel rounded-sm">
          <p className="text-body text-ink">{step.content}</p>
        </div>
      )}

      {/* Checklist */}
      {step.type === "check" && step.checks && (
        <div className="space-y-2">
          {step.checks.map((check) => (
            <label
              key={check.id}
              className="flex items-center gap-3 p-4 bg-panel rounded-sm cursor-pointer hover:bg-card transition-colors"
            >
              <input
                type="checkbox"
                checked={checklistProgress[check.id] || false}
                onChange={(e) => onCheckChange(check.id, e.target.checked)}
                className="w-5 h-5 accent-healthy rounded"
              />
              <span className={`text-body ${checklistProgress[check.id] ? "text-muted line-through" : "text-ink"}`}>
                {check.label}
              </span>
            </label>
          ))}
          {!allChecksCompleted && (
            <p className="text-body-small text-muted mt-2">
              Complete all items to proceed to the next step
            </p>
          )}
        </div>
      )}

      {/* Action button */}
      {step.type === "action" && step.action && (
        <Link href={step.action.href || "#"}>
          <Button variant="primary" icon={ExternalLink}>
            {step.action.label}
          </Button>
        </Link>
      )}

      {/* Tips */}
      {step.tips && step.tips.length > 0 && (
        <Card className="bg-healthy/5 border-healthy/20">
          <div className="p-4">
            <p className="text-label-mono text-muted mb-3 flex items-center gap-2">
              <Lightbulb size={14} className="text-healthy" />
              TIPS
            </p>
            <ul className="space-y-2">
              {step.tips.map((tip, i) => (
                <li key={i} className="text-body-small text-ink flex items-start gap-2">
                  <span className="text-healthy mt-0.5">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-line">
        <Button
          variant="secondary"
          icon={ArrowLeft}
          onClick={onBack}
          disabled={isFirstStep}
        >
          Back
        </Button>
        <Button
          variant={isLastStep ? "primary" : "secondary"}
          onClick={onComplete}
          disabled={!canProceed}
        >
          {isLastStep ? "Complete Workflow" : "Mark Complete & Continue"}
          {!isLastStep && <ArrowRight size={16} className="ml-2" />}
        </Button>
      </div>
    </div>
  );
}

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;

  const workflow = workflows.find((w) => w.id === workflowId);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [checklistProgress, setChecklistProgress] = useState<Record<string, boolean>>({});
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [isWorkflowComplete, setIsWorkflowComplete] = useState(false);

  // Load progress from localStorage
  useEffect(() => {
    if (!workflow) return;

    const stored = localStorage.getItem("workflow-progress");
    if (stored) {
      try {
        const allProgress: WorkflowProgress[] = JSON.parse(stored);
        const progress = allProgress.find((p) => p.workflowId === workflowId);
        if (progress) {
          setCurrentStepIndex(progress.currentStep);
          setCompletedSteps(progress.completedSteps);
          setChecklistProgress(progress.checklistProgress);
          setIsWorkflowComplete(!!progress.completedAt);
        }
      } catch {
        // Invalid JSON, ignore
      }
    }
  }, [workflowId, workflow]);

  // Save progress to localStorage
  const saveProgress = (updates: Partial<WorkflowProgress>) => {
    const stored = localStorage.getItem("workflow-progress");
    let allProgress: WorkflowProgress[] = [];
    if (stored) {
      try {
        allProgress = JSON.parse(stored);
      } catch {
        // Invalid JSON, start fresh
      }
    }

    const existingIndex = allProgress.findIndex((p) => p.workflowId === workflowId);
    const newProgress: WorkflowProgress = {
      workflowId,
      currentStep: updates.currentStep ?? currentStepIndex,
      completedSteps: updates.completedSteps ?? completedSteps,
      checklistProgress: updates.checklistProgress ?? checklistProgress,
      startedAt: existingIndex >= 0 ? allProgress[existingIndex].startedAt : new Date().toISOString(),
      completedAt: updates.completedAt,
    };

    if (existingIndex >= 0) {
      allProgress[existingIndex] = newProgress;
    } else {
      allProgress.push(newProgress);
    }

    localStorage.setItem("workflow-progress", JSON.stringify(allProgress));
  };

  if (!workflow) {
    return (
      <AppShell section="LEARN" title="Workflow Not Found">
        <Card>
          <div className="p-12 text-center">
            <Route size={48} className="mx-auto text-muted mb-4" />
            <p className="text-body-strong text-ink mb-2">Workflow not found</p>
            <p className="text-body-small text-muted mb-4">
              The workflow you're looking for doesn't exist.
            </p>
            <Link href="/workflows">
              <Button variant="secondary">Back to Workflows</Button>
            </Link>
          </div>
        </Card>
      </AppShell>
    );
  }

  const currentStep = workflow.steps[currentStepIndex];
  const IconComponent = categoryIcons[workflow.icon] || Route;

  const handleCheckChange = (checkId: string, checked: boolean) => {
    const newProgress = { ...checklistProgress, [checkId]: checked };
    setChecklistProgress(newProgress);
    saveProgress({ checklistProgress: newProgress });
  };

  const handleCompleteStep = () => {
    const stepId = currentStep.id;
    const newCompletedSteps = completedSteps.includes(stepId)
      ? completedSteps
      : [...completedSteps, stepId];

    setCompletedSteps(newCompletedSteps);

    if (currentStepIndex < workflow.steps.length - 1) {
      // Move to next step
      const newIndex = currentStepIndex + 1;
      setCurrentStepIndex(newIndex);
      saveProgress({
        currentStep: newIndex,
        completedSteps: newCompletedSteps,
      });
    } else {
      // Complete workflow
      setIsWorkflowComplete(true);
      setShowCompletionModal(true);
      saveProgress({
        completedSteps: newCompletedSteps,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      const newIndex = currentStepIndex - 1;
      setCurrentStepIndex(newIndex);
      saveProgress({ currentStep: newIndex });
    }
  };

  const handleJumpToStep = (index: number) => {
    setCurrentStepIndex(index);
    saveProgress({ currentStep: index });
  };

  const handleRestart = () => {
    setCurrentStepIndex(0);
    setCompletedSteps([]);
    setChecklistProgress({});
    setIsWorkflowComplete(false);

    const stored = localStorage.getItem("workflow-progress");
    if (stored) {
      try {
        const allProgress: WorkflowProgress[] = JSON.parse(stored);
        const filtered = allProgress.filter((p) => p.workflowId !== workflowId);
        localStorage.setItem("workflow-progress", JSON.stringify(filtered));
      } catch {
        // Invalid JSON, ignore
      }
    }
  };

  const progressPct = (completedSteps.length / workflow.steps.length) * 100;

  return (
    <AppShell section="LEARN" title={workflow.title}>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <div className="p-5">
            <div className="flex items-start gap-4">
              <Link href="/workflows" className="text-muted hover:text-ink">
                <ArrowLeft size={20} />
              </Link>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-ember-tint flex items-center justify-center">
                    <IconComponent size={20} className="text-ember" />
                  </div>
                  <div>
                    <h1 className="text-heading-section text-ink">{workflow.title}</h1>
                    <p className="text-body-small text-muted">{workflow.description}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-body-small text-muted">
                      {completedSteps.length} of {workflow.steps.length} steps completed
                    </span>
                    <span className="text-body-small text-muted flex items-center gap-1">
                      <Clock size={12} />
                      {workflow.estimatedTime}
                    </span>
                  </div>
                  <div className="h-2 bg-panel rounded-full overflow-hidden">
                    <div
                      className="h-full bg-healthy transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {isWorkflowComplete && (
                  <div className="mt-4 flex items-center gap-2">
                    <Badge tone="healthy">Completed</Badge>
                    <Button variant="secondary" size="small" icon={RotateCcw} onClick={handleRestart}>
                      Restart
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Steps sidebar - desktop */}
          <div className="hidden lg:block">
            <Card>
              <SectionHeader title="Steps" />
              <div className="p-2">
                {workflow.steps.map((step, index) => {
                  const isCompleted = completedSteps.includes(step.id);
                  const isCurrent = index === currentStepIndex;

                  return (
                    <button
                      key={step.id}
                      onClick={() => handleJumpToStep(index)}
                      className={`w-full flex items-center gap-3 p-3 rounded-sm text-left transition-colors ${
                        isCurrent ? "bg-ember-tint" : "hover:bg-panel"
                      }`}
                    >
                      <StepIcon step={step} isCompleted={isCompleted} isCurrent={isCurrent} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-body-small ${isCurrent ? "text-ink font-medium" : isCompleted ? "text-muted" : "text-ink"}`}>
                          {step.title}
                        </p>
                        {step.estimatedTime && (
                          <p className="text-body-small text-muted">{step.estimatedTime}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Prerequisites & Outcomes */}
            {(workflow.prerequisites || workflow.outcomes) && (
              <Card className="mt-4">
                {workflow.prerequisites && (
                  <div className="p-4 border-b border-line">
                    <p className="text-label-mono text-muted mb-2">PREREQUISITES</p>
                    <ul className="space-y-1">
                      {workflow.prerequisites.map((prereq, i) => (
                        <li key={i} className="text-body-small text-muted flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-muted" />
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {workflow.outcomes && (
                  <div className="p-4">
                    <p className="text-label-mono text-muted mb-2">OUTCOMES</p>
                    <ul className="space-y-1">
                      {workflow.outcomes.map((outcome, i) => (
                        <li key={i} className="text-body-small text-healthy flex items-center gap-2">
                          <CheckCircle size={12} />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Step content */}
          <div className="lg:col-span-3">
            {/* Mobile step indicator */}
            <div className="lg:hidden mb-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {workflow.steps.map((step, index) => {
                  const isCompleted = completedSteps.includes(step.id);
                  const isCurrent = index === currentStepIndex;

                  return (
                    <button
                      key={step.id}
                      onClick={() => handleJumpToStep(index)}
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? "bg-healthy"
                          : isCurrent
                          ? "bg-ember"
                          : "bg-panel border border-line"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-white" />
                      ) : (
                        <span className={`text-body-small ${isCurrent ? "text-white" : "text-muted"}`}>
                          {index + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <Card>
              <div className="p-6">
                <StepContent
                  step={currentStep}
                  workflow={workflow}
                  checklistProgress={checklistProgress}
                  onCheckChange={handleCheckChange}
                  onComplete={handleCompleteStep}
                  onBack={handleBack}
                  isFirstStep={currentStepIndex === 0}
                  isLastStep={currentStepIndex === workflow.steps.length - 1}
                  isCompleted={completedSteps.includes(currentStep.id)}
                />
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Completion modal */}
      <Modal
        open={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        title="Workflow Complete!"
      >
        <div className="py-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-healthy/10 flex items-center justify-center mx-auto">
            <PartyPopper size={40} className="text-healthy" />
          </div>
          <div>
            <h2 className="text-heading-section text-ink mb-2">Congratulations!</h2>
            <p className="text-body text-muted">
              You've completed the "{workflow.title}" workflow.
            </p>
          </div>

          {workflow.outcomes && (
            <Card className="bg-panel text-left">
              <div className="p-4">
                <p className="text-label-mono text-muted mb-3">WHAT YOU ACCOMPLISHED</p>
                <ul className="space-y-2">
                  {workflow.outcomes.map((outcome, i) => (
                    <li key={i} className="text-body text-ink flex items-center gap-2">
                      <CheckCircle size={16} className="text-healthy" />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          )}
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={() => setShowCompletionModal(false)}>
            Review Steps
          </Button>
          <Link href="/workflows">
            <Button variant="primary">Back to Workflows</Button>
          </Link>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
