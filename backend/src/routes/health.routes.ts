import { Router } from "express";

/** Liveness check: lets us (and hosting platforms) confirm the API is running. */
export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});