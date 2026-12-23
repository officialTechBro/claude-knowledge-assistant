import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { z } from "zod";

if (existsSync(".env")) {
  loadEnvFile();
}

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum([ "development", "production", "test"]).default("development"),
    APP_NAME: z.string().trim().min(1).default("Claude Knowledge Assistant"),
    APP_VERSION: z.string().trim().min(1).default("1.0.0"),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info")
});

export const env = envSchema.parse(process.env);