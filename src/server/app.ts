import express from "express";

import { requestLogger } from "../middleware/request-logger.middleware.js";
import { errorHandler } from "../middleware/error.middleware.js";
import { notFoundHandler } from "../middleware/not-found.middleware.js";
import { rootRouter } from "../routes/index.js";

export function createApp() {
  const app = express();

  // Global middleware
  app.use(requestLogger);
  app.use(express.json({ limit: "100kb" }));

  // Application routes
  app.use(rootRouter);

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}