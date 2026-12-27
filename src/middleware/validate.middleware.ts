import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../errors/app.error.js";

export function validateBody(schema: z.ZodType): RequestHandler {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            next(
                new AppError(
                    400,
                    "Validation failed",
                    "VALIDATION_ERROR",
                    result.error.issues.map((issue) => ({
                        field: issue.path.join("."),
                        message: issue.message
                    }))
                )
            )

            return;
        }

        req.body = result.data;

        next();
    };
}