interface RolloutStepperProps {
  steps: string[];
  current: number;
  shortLabels?: string[];
}

export function RolloutStepper({ steps, current, shortLabels }: RolloutStepperProps) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const isCompleted = i < current;
        const isCurrent = i === current;
        const isUpcoming = i > current;
        const labels = shortLabels || steps;

        return (
          <div key={step} className="flex items-center">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? "bg-ember"
                    : isCurrent
                    ? "border-2 border-ember bg-ember/20"
                    : "border-2 border-line"
                }`}
              >
                {isCompleted && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2.5 6L5 8.5L9.5 3.5"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {isCurrent && <div className="w-2 h-2 rounded-full bg-ember" />}
              </div>
              <span
                className={`text-[11px] mt-1.5 whitespace-nowrap ${
                  isCurrent ? "text-body-strong text-ink" : "text-muted"
                }`}
              >
                <span className="hidden md:inline">{step}</span>
                <span className="md:hidden">{labels[i]}</span>
              </span>
            </div>

            {/* Connector line */}
            {i < steps.length - 1 && (
              <div
                className={`h-0.5 w-8 md:w-12 mx-1 ${
                  isCompleted ? "bg-ember" : "bg-line"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
