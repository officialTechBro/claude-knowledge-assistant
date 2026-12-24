import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { z } from "zod";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum([ "development", "production", "test"]).default("development"),
    APP_NAME: z.string().trim().min(1).default("Claude Knowledge Assistant"),
    APP_VERSION: z.string().trim().min(1).default("1.0.0"),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

    ANTHROPIC_API_KEY: z.string().trim().min( 1, "Anthropic API key is required"),
    CLAUDE_MODEL: z.string().trim().min(1).default("claude-haiku-4-5"),
    CLAUDE_MAX_TURNS: z.coerce.number().int().min(1).max(10).default(1),
    CLAUDE_MAX_BUDGET_USD: z.coerce.number().positive().max(1).default(0.05)
});

export const env = envSchema.parse(process.env);