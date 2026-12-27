import { executeClaudeAgent } from "../agents/claude.agent.js";
import { AppError } from "../errors/app.error.js";
import type { AskAgentInput } from "../schemas/agent.schema.js";

export type AskAgentResult = {
  question: string;
  conversationId?: string;
  answer: string;
  metadata: {
    provider: string;
    model: string;
    timestamp: string;
    durationMs: number;
    turns: number;
    inputTokens: number;
    outputTokens: number;
    totalCostUsd: number;
  };
};

export async function askAgent(input: AskAgentInput): Promise<AskAgentResult> {
    try {
      const result =  await executeClaudeAgent(input.question)

      return {
        question: input.question,
        ...(input.conversationId !== undefined ? {conversationId: input.conversationId} : {}),
        answer: result.answer,
        metadata: {
          provider: "Claude",
          model: result.model,
          timestamp: new Date().toISOString(),
          durationMs: result.durationMs,
          turns: result.turns,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          totalCostUsd: result.totalCostUsd
        }
      }
    } catch (error: unknown) {
      console.error("Claude agent execution failes",
        error instanceof Error ? error.name : "UnknownError"
      )

      throw new AppError(
        502,
        "Unable to generate an AI response",
        "AGENT_EXECUTION_ERROR"
      )
    }
}