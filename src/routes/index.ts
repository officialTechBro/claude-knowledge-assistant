import { Router } from "express";
import { healthRouter } from "./health.routes.js";
import { agentRouter } from "./agent.routes.js";

export const rootRouter = Router();

rootRouter.use(healthRouter);
rootRouter.use("/api/agent", agentRouter);