import express from "express";
import { healthRouter } from "./routes/health.routes";

/**
 * Builds the Express app WITHOUT starting the server,
 * so tests can use it directly through Supertest.
 */
export function createApp() {
  const app = express();
  app.use(express.json());

  app.use("/api", healthRouter);

  return app;
}