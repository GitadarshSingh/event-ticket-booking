import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app-errors";

/**
 * One place that turns errors into JSON responses: { "error": "message" }.
 * Unknown errors become a 500 without leaking internal details.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};