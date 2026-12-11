import express, { Express } from "express";

/**
 * Builds and returns the Express application.
 * Kept separate from server.ts so tests can use the app without opening a port.
 */
export function createApp(): Express {
  const app = express();

  // Simple endpoint to confirm the server is alive.
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  return app;
}