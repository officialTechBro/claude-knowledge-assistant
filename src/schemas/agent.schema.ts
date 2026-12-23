import { z } from "zod";

export const askAgentSchema = z.object({
  question: z.string()
    .trim()
    .min(1, "Question is required")
    .max(2000, "Question cannot exceed 2000 characters")
});

export type AskAgentInput = z.infer<typeof askAgentSchema>;