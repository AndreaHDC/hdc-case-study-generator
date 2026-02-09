"use client";

import { StepData } from "@/lib/types";

interface ProgressBarProps {
  steps: StepData[];
  currentStep: number;
  onStepClick: (stepId: number) => void;
}

export default function ProgressBar({
  steps,
  currentStep,
  onStepClick,
}: ProgressBarProps) {
  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = step.status === "approved";
          const isCurrent = step.id === currentStep;
          const isClickable = isCompleted;

          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <button
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={!isClickable}
                className={`
                  flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold
                  transition-all duration-200 shrink-0
                  ${
                    isCompleted
                      ? "bg-emerald-500 text-white cursor-pointer hover:bg-emerald-600"
                      : isCurrent
                      ? "bg-blue-600 text-white ring-4 ring-blue-200"
                      : "bg-gray-200 text-gray-500"
                  }
                  ${!isClickable ? "cursor-default" : ""}
                `}
                title={step.title}
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  step.id
                )}
              </button>
              {index < steps.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-2 rounded-full transition-colors duration-200 ${
                    steps[index + 1].status === "approved" ||
                    (isCompleted && steps[index + 1].id === currentStep)
                      ? "bg-emerald-500"
                      : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-2">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`text-xs text-center w-10 ${
              step.id === currentStep
                ? "text-blue-600 font-semibold"
                : step.status === "approved"
                ? "text-emerald-600"
                : "text-gray-400"
            }`}
          >
            {step.title.replace("The ", "")}
          </div>
        ))}
      </div>
    </div>
  );
}
