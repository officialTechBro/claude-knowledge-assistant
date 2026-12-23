import { z } from "zod";

export const askAgentSchema = z.object({
    question: z.string()
        .trim()
        .min(1, "Question is required")
        .max(2000, "Question cannot exceed 2000 characters"),
    conversationId: z.uuid().optional()
});

export type AskAgentInput = z.infer<typeof askAgentSchema>;