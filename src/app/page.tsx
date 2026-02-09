"use client";

import { useState, useEffect, useCallback } from "react";
import { StepData } from "@/lib/types";
import { STEPS_CONFIG } from "@/lib/prompts";
import ProgressBar from "@/components/ProgressBar";
import StepCard from "@/components/StepCard";
import CaseStudyPreview from "@/components/CaseStudyPreview";

const STORAGE_KEY = "hdc-case-study-draft";

function createInitialSteps(): StepData[] {
  return STEPS_CONFIG.map((config) => ({
    ...config,
    userInput: "",
    polishedOutput: "",
    status: "pending" as const,
  }));
}

export default function Home() {
  const [steps, setSteps] = useState<StepData[]>(createInitialSteps);
  const [currentStep, setCurrentStep] = useState(1);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.steps && parsed.currentStep) {
          setSteps(parsed.steps);
          setCurrentStep(parsed.currentStep);
        }
      }
    } catch {
      // Ignore parse errors
    }
    setHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ steps, currentStep })
      );
    }
  }, [steps, currentStep, hydrated]);

  const allApproved = steps.every((s) => s.status === "approved");

  const getPreviousSections = useCallback(
    (stepId: number) => {
      return steps
        .filter((s) => s.id < stepId && s.status === "approved")
        .map((s) => ({ title: s.title, content: s.polishedOutput }));
    },
    [steps]
  );

  function updateStep(stepId: number, updates: Partial<StepData>) {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, ...updates } : s))
    );
  }

  function handleApprove(stepId: number, polishedOutput: string) {
    updateStep(stepId, { polishedOutput, status: "approved" });
    // Advance to next unapproved step
    const nextUnapproved = steps.find(
      (s) => s.id > stepId && s.status !== "approved"
    );
    if (nextUnapproved) {
      setCurrentStep(nextUnapproved.id);
    } else if (steps.every((s) => s.id === stepId || s.status === "approved")) {
      // All done — stay on last step (preview will show)
      setCurrentStep(stepId);
    }
  }

  function handleStepClick(stepId: number) {
    setCurrentStep(stepId);
  }

  function handleReset() {
    setSteps(createInitialSteps());
    setCurrentStep(1);
    localStorage.removeItem(STORAGE_KEY);
  }

  function handleEditStep(stepId: number) {
    updateStep(stepId, { status: "drafting" });
    setCurrentStep(stepId);
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  const currentStepData = steps.find((s) => s.id === currentStep);

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <ProgressBar
          steps={steps}
          currentStep={currentStep}
          onStepClick={handleStepClick}
        />

        {allApproved ? (
          <CaseStudyPreview
            steps={steps}
            onReset={handleReset}
            onEditStep={handleEditStep}
          />
        ) : currentStepData ? (
          <StepCard
            key={currentStepData.id}
            step={currentStepData}
            previousSections={getPreviousSections(currentStepData.id)}
            onApprove={(output) => handleApprove(currentStepData.id, output)}
            onUpdateInput={(input) =>
              updateStep(currentStepData.id, { userInput: input })
            }
            onUpdatePolished={(output) =>
              updateStep(currentStepData.id, { polishedOutput: output })
            }
            onSetStatus={(status) =>
              updateStep(currentStepData.id, { status })
            }
          />
        ) : null}
      </div>
    </main>
  );
}
