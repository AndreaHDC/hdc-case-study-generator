"use client";

import { useState } from "react";
import { StepData } from "@/lib/types";

interface CopyButtonProps {
  steps: StepData[];
  title: string;
}

function buildHtml(steps: StepData[], title: string): string {
  const sectionHtml = steps
    .map(
      (step) => `
    <h2 style="font-size:16pt;color:#2c5f8a;margin-top:24px;margin-bottom:8px;font-family:Arial,sans-serif;">${step.title}</h2>
    <p style="font-size:11pt;color:#333333;line-height:1.6;font-family:Arial,sans-serif;">${step.polishedOutput.replace(/\n/g, "<br/>")}</p>
  `
    )
    .join("");

  return `
    <h1 style="font-size:22pt;color:#1a1a2e;margin-bottom:24px;font-family:Arial,sans-serif;">${title}</h1>
    ${sectionHtml}
  `.trim();
}

function buildPlainText(steps: StepData[], title: string): string {
  return [
    title.toUpperCase(),
    "",
    ...steps.flatMap((step) => [step.title.toUpperCase(), "", step.polishedOutput, ""]),
  ].join("\n");
}

export default function CopyButton({ steps, title }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const html = buildHtml(steps, title);
    const plain = buildPlainText(steps, title);

    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className={`
        px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-200
        ${
          copied
            ? "bg-emerald-500 text-white"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }
      `}
    >
      {copied ? "Copied!" : "Copy to Clipboard"}
    </button>
  );
}
