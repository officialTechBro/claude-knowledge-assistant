import { query } from "@anthropic-ai/claude-agent-sdk";
import { env } from "../config/env.js";
import { KNOWLEDGE_ASSISTANT_SYSTEM_PROMPT } from "../prompts/knowledge-assistant.prompt.js";


export type AgentExecutionResult = {
    answer: string
    sessionId: string
    model: string
    durationMs: number
    turns: number
    inputTokens: number
    outputTokens: number
    totalCostUsd: number
}

export async function executeClaudeAgent(question: string): Promise<AgentExecutionResult> {
    const agent = query({
        prompt: question,
        options: {
            systemPrompt: KNOWLEDGE_ASSISTANT_SYSTEM_PROMPT,
            model: env.CLAUDE_MODEL,
            maxTurns: env.CLAUDE_MAX_TURNS,
            maxBudgetUsd: env.CLAUDE_MAX_BUDGET_USD,
            tools: [],
            settingSources: [],
            persistSession: false
        }
    })

    let result: AgentExecutionResult | undefined

    for await (const message of agent) {
        if (message.type !== "result") {
            continue
        }

        if (message.subtype === "success" && !message.is_error) {
            result = {
                answer: message.result,
                sessionId: message.session_id,
                model: env.CLAUDE_MODEL,
                durationMs: message.duration_ms,
                turns: message.num_turns,
                inputTokens: message.usage.input_tokens,
                outputTokens: message.usage.output_tokens,
                totalCostUsd: message.total_cost_usd
            };
        } else {
            throw new Error(`Agent execution failed: ${message.subtype}`)
        }

        
    }

    if (!result) {
        throw new Error("Agent completed without returning a result");
    }

    return result
}