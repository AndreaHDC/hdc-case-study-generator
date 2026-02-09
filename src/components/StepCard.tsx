"use client";

import { useState, useRef, useEffect } from "react";
import { StepData } from "@/lib/types";

interface StepCardProps {
  step: StepData;
  previousSections: { title: string; content: string }[];
  onApprove: (polishedOutput: string) => void;
  onUpdateInput: (userInput: string) => void;
  onUpdatePolished: (polishedOutput: string) => void;
  onSetStatus: (status: StepData["status"]) => void;
}

export default function StepCard({
  step,
  previousSections,
  onApprove,
  onUpdateInput,
  onUpdatePolished,
  onSetStatus,
}: StepCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [regenInstructions, setRegenInstructions] = useState("");
  const [showRegenInput, setShowRegenInput] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.max(120, textareaRef.current.scrollHeight) + "px";
    }
  }, [step.userInput]);

  useEffect(() => {
    if (editTextareaRef.current) {
      editTextareaRef.current.style.height = "auto";
      editTextareaRef.current.style.height =
        Math.max(120, editTextareaRef.current.scrollHeight) + "px";
    }
  }, [editText]);

  async function handleGenerate(additionalInstructions?: string) {
    setIsLoading(true);
    setError(null);
    onSetStatus("drafting");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: step.id,
          stepTitle: step.title,
          userInput: step.userInput,
          previousSections,
          additionalInstructions,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to generate content");
      }

      onUpdatePolished(data.content);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      onSetStatus("pending");
    } finally {
      setIsLoading(false);
    }
  }

  function handleApprove() {
    if (isEditing) {
      onUpdatePolished(editText);
      onApprove(editText);
    } else {
      onApprove(step.polishedOutput);
    }
    setIsEditing(false);
    setShowRegenInput(false);
  }

  function handleEdit() {
    setEditText(step.polishedOutput);
    setIsEditing(true);
    setShowRegenInput(false);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setEditText("");
  }

  function handleRegenerate() {
    setShowRegenInput(true);
    setIsEditing(false);
  }

  function handleRegenSubmit() {
    setShowRegenInput(false);
    handleGenerate(regenInstructions || undefined);
    setRegenInstructions("");
  }

  function handleReEditAfterApprove() {
    onSetStatus("drafting");
    setIsEditing(false);
  }

  // State: Approved
  if (step.status === "approved") {
    return (
      <div className="bg-white rounded-xl border border-emerald-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center">
            <svg
              className="w-4 h-4"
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
          </div>
          <h2 className="text-xl font-bold text-gray-900">
            Step {step.id}: {step.title}
          </h2>
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-medium">
            Approved
          </span>
        </div>
        <div className="bg-emerald-50 rounded-lg p-5 mb-4">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {step.polishedOutput}
          </p>
        </div>
        <button
          onClick={handleReEditAfterApprove}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          Re-edit this section
        </button>
      </div>
    );
  }

  // State: Review (has polished output)
  if (step.status === "drafting" && step.polishedOutput) {
    return (
      <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
            {step.id}
          </div>
          <h2 className="text-xl font-bold text-gray-900">
            Step {step.id}: {step.title}
          </h2>
        </div>

        <p className="text-gray-500 mb-4 text-sm">
          Review the polished version below:
        </p>

        {isEditing ? (
          <div className="mb-4">
            <textarea
              ref={editTextareaRef}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-4 text-gray-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <div className="flex gap-3 mt-3">
              <button
                onClick={handleApprove}
                className="px-5 py-2.5 bg-emerald-500 text-white rounded-lg font-semibold text-sm hover:bg-emerald-600 transition-colors"
              >
                Approve Edit
              </button>
              <button
                onClick={handleCancelEdit}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-blue-50 rounded-lg p-5 mb-4">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {step.polishedOutput}
              </p>
            </div>

            {showRegenInput && (
              <div className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={regenInstructions}
                  onChange={(e) => setRegenInstructions(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRegenSubmit()}
                  placeholder="Any specific changes? (optional)"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleRegenSubmit}
                  className="px-4 py-2 bg-amber-500 text-white rounded-lg font-semibold text-sm hover:bg-amber-600 transition-colors"
                >
                  Regenerate
                </button>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                className="px-5 py-2.5 bg-emerald-500 text-white rounded-lg font-semibold text-sm hover:bg-emerald-600 transition-colors"
              >
                Approve
              </button>
              <button
                onClick={handleEdit}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleRegenerate}
                className="px-5 py-2.5 bg-amber-100 text-amber-800 rounded-lg font-semibold text-sm hover:bg-amber-200 transition-colors"
              >
                Regenerate
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // State: Input (pending or drafting without output)
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
          {step.id}
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          Step {step.id}: {step.title}
        </h2>
      </div>

      <p className="text-gray-600 mb-4">{step.prompt}</p>

      <textarea
        ref={textareaRef}
        value={step.userInput}
        onChange={(e) => onUpdateInput(e.target.value)}
        placeholder="Type your answer here..."
        className="w-full rounded-lg border border-gray-300 p-4 text-gray-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none min-h-[120px]"
        disabled={isLoading}
      />

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
          <button
            onClick={() => handleGenerate()}
            className="ml-2 underline font-medium"
          >
            Try again
          </button>
        </div>
      )}

      <div className="mt-4">
        <button
          onClick={() => handleGenerate()}
          disabled={isLoading || !step.userInput.trim()}
          className={`
            px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200
            ${
              isLoading || !step.userInput.trim()
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }
          `}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Generating...
            </span>
          ) : (
            "Generate"
          )}
        </button>
      </div>
    </div>
  );
}
