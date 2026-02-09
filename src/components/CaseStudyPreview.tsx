"use client";

import { useState } from "react";
import { StepData } from "@/lib/types";
import CopyButton from "./CopyButton";

interface CaseStudyPreviewProps {
  steps: StepData[];
  onReset: () => void;
  onEditStep: (stepId: number) => void;
}

export default function CaseStudyPreview({
  steps,
  onReset,
  onEditStep,
}: CaseStudyPreviewProps) {
  const [title, setTitle] = useState("HDC Case Study");
  const [editingTitle, setEditingTitle] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-8 border-b border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Case Study Complete
          </h2>
          <div className="flex gap-3">
            <CopyButton steps={steps} title={title} />
            <button
              onClick={onReset}
              className="px-6 py-3 rounded-lg font-semibold text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              Start New Case Study
            </button>
          </div>
        </div>

        <div className="mb-6">
          {editingTitle ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)}
                onBlur={() => setEditingTitle(false)}
                autoFocus
                className="text-2xl font-bold text-[#1a1a2e] border-b-2 border-blue-500 focus:outline-none bg-transparent w-full"
              />
            </div>
          ) : (
            <button
              onClick={() => setEditingTitle(true)}
              className="group text-left"
            >
              <h1 className="text-2xl font-bold text-[#1a1a2e] group-hover:text-blue-600 transition-colors">
                {title}
                <span className="text-xs text-gray-400 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  click to edit
                </span>
              </h1>
            </button>
          )}
        </div>
      </div>

      <div className="p-8 space-y-8">
        {steps.map((step) => (
          <div key={step.id} className="group">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-[#2c5f8a]">
                {step.title}
              </h2>
              <button
                onClick={() => onEditStep(step.id)}
                className="text-xs text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all font-medium"
              >
                Edit
              </button>
            </div>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {step.polishedOutput}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
