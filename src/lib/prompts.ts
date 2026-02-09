import { StepData } from "./types";

export const STEPS_CONFIG: Omit<StepData, "userInput" | "polishedOutput" | "status">[] = [
  {
    id: 1,
    title: "The Client",
    prompt:
      "Describe the client. What industry are they in? Where are they based? Any relevant details like company size, B2B/B2C, market reach?",
  },
  {
    id: 2,
    title: "The Challenge",
    prompt:
      "What problem were they facing? What was broken, inefficient, or holding them back?",
  },
  {
    id: 3,
    title: "The Data",
    prompt:
      "What data did you use to get started? Where did it come from? How was it structured?",
  },
  {
    id: 4,
    title: "The Solution",
    prompt:
      "What did you build or deliver? Describe the technical solution, tools used, and how it works.",
  },
  {
    id: 5,
    title: "The Results",
    prompt:
      "What was the impact? Share any metrics, improvements, or measurable outcomes.",
  },
  {
    id: 6,
    title: "Future Expansion",
    prompt:
      "How could this be expanded further? What are the next steps or future enhancements?",
  },
];

export function buildSystemPrompt(
  stepTitle: string,
  previousSections: { title: string; content: string }[],
  additionalInstructions?: string
): string {
  const previousContext =
    previousSections.length > 0
      ? previousSections
          .map((s) => `**${s.title}:**\n${s.content}`)
          .join("\n\n")
      : "No previous sections yet.";

  const extra = additionalInstructions
    ? `\nAdditional instructions from the user: ${additionalInstructions}`
    : "";

  return `You are a professional case study writer. Your tone is corporate and polished but not overly formal.

You are helping a team member write a case study, section by section. Here is what has been approved so far:

${previousContext}

Now write the next section: "${stepTitle}"

Rules:
- Write in professional prose paragraphs
- Do not use markdown formatting (no #, no **, no bullet points)
- Do not add sections or content the user did not mention
- Keep it concise but thorough
- Use an engaging, confident tone
- Output ONLY the polished section text, nothing else${extra}`;
}
