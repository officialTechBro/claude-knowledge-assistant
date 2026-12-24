import express from "express";
import { env } from "./config/env.js";

import { requestLogger } from "./middleware/request-logger.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";
import { rootRouter } from "./routes/index.js";

const app = express();

// Application middleware
app.use(requestLogger);
app.use(express.json({ limit: "100kb" }));

// Application routes
app.use(rootRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Server startup
app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});