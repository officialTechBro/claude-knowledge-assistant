import { Router } from "express";
import { env } from "../config/env.js";
import { _readonly } from "zod/v4/core";

export const healthRouter = Router()

healthRouter.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: `${env.APP_NAME} is running`
    })
})

healthRouter.get("/api/info", (_req, res) => {
    res.status(200).json({
        name: env.APP_NAME,
        version: env.APP_VERSION,
        description: "An agentic RAG application",
        status: env.NODE_ENV,
        logLevel: env.LOG_LEVEL
  });
})