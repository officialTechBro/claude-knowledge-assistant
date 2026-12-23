import express from "express";
import { env } from "./config/env.js";
import { askAgentSchema } from "./schemas/agent.schema.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";

const app = express();

app.use((req, res, next) => {
    if (env.LOG_LEVEL === "debug" || env.LOG_LEVEL === "info") {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
    }
    next()
})

app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: `${env.APP_NAME} is running`
  });
});

app.get("/api/info", (_req, res) => {
  res.status(200).json({
    name: env.APP_NAME,
    version: env.APP_VERSION,
    description: "An agentic RAG application",
    status: env.NODE_ENV,
    logLevel: env.LOG_LEVEL
  });
});

app.post("/api/agent/ask", (req, res) => {
    const result = askAgentSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({
            error: "Validatation failed",
            details: result.error.issues
        })
        return
    }

    const {question} = result.data

    res.status(200).json({
        question,
        answer: "Claude integration coming soon"
    });
});

app.use(errorHandler)
app.use(notFoundHandler)

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});