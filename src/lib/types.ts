export type StepStatus = "pending" | "drafting" | "approved";

export interface StepData {
  id: number;
  title: string;
  prompt: string;
  userInput: string;
  polishedOutput: string;
  status: StepStatus;
}

export interface GenerateRequest {
  step: number;
  stepTitle: string;
  userInput: string;
  previousSections: { title: string; content: string }[];
  additionalInstructions?: string;
}

export interface GenerateResponse {
  content: string;
  error?: string;
}
