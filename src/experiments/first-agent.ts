import { query } from "@anthropic-ai/claude-agent-sdk";
import { env } from "../config/env.js";

async function main(): Promise<void> {
  const agent = query({
    prompt: "Explain RAG in three short sentences.",
    options: {
      model: env.CLAUDE_MODEL,
      maxTurns: env.CLAUDE_MAX_TURNS,
      maxBudgetUsd: env.CLAUDE_MAX_BUDGET_USD,
      tools: [],
      settingSources: []
    }
  });

  let resultReceived = false

  for await (const message of agent) {
      if (message.type !== "result") {
        continue;
      }

      resultReceived = true

    if (message.subtype === "success" && !message.is_error) {
          const result = {
            answer: message.result,
            durationMs: message.duration_ms,
            turns: message.num_turns,
            inputTokens: message.usage.input_tokens,
            outputTokens: message.usage.output_tokens,
            totalCostUsd: message.total_cost_usd,
            sessionId: message.session_id
          }
          console.log("Agent execution successful");
          console.log(result);
      } else {
          console.error("Agent execution failed:", message.subtype);
          process.exitCode = 1;
      }
  }

  if (!resultReceived) {
    throw new Error("Agent completed without returning a result");
  }
}

main().catch((error: unknown) => {
  console.error("Agent execution failed:", error);
  process.exitCode = 1;
});