interface StepProgressProps {
  currentStep: number;
  totalSteps?: number;
}

export function StepProgress({ currentStep, totalSteps = 3 }: StepProgressProps) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-label-mono text-ember-text">
        Step {currentStep} of {totalSteps}
      </span>
      <div className="flex gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`h-1 w-8 rounded-full ${
              i < currentStep ? "bg-ember" : "bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
