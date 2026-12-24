import type { AskAgentInput } from "../schemas/agent.schema.js";

export type AskAgentResult = {
  question: string;
  conversationId?: string;
  answer: string;
  metadata: {
    provider: string,
    model: string,
    timestamp: string
  }
};

export async function askAgent(input: AskAgentInput): Promise<AskAgentResult> {
    return {
        question: input.question,
        ...(input.conversationId !== undefined ? { conversationId: input.conversationId } : {}),
        answer: "Claude integration coming soon",
        metadata: {
            provider: "mock",
            model: "placeholder",
            timestamp: new Date().toISOString()
        }
    };
}