import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/anthropic";
import { buildSystemPrompt } from "@/lib/prompts";
import { GenerateRequest, GenerateResponse } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { stepTitle, userInput, previousSections, additionalInstructions } =
      body;

    if (!userInput || !userInput.trim()) {
      return NextResponse.json(
        { error: "User input is required" } as GenerateResponse,
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const systemPrompt = buildSystemPrompt(
      stepTitle,
      previousSections,
      additionalInstructions
    );

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Here is the raw input for the "${stepTitle}" section:\n\n${userInput}`,
        },
      ],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    const content = textBlock ? textBlock.text : "";

    return NextResponse.json({ content } as GenerateResponse);
  } catch (error: unknown) {
    console.error("API generation error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to generate content";
    return NextResponse.json(
      { content: "", error: errorMessage } as GenerateResponse,
      { status: 500 }
    );
  }
}
