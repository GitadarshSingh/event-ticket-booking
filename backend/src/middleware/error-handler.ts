import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app-errors";

/**
 * The ONE place that turns errors into JSON responses: { "error": "message" }.
 * Unknown errors become a 500 without leaking internal details.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (isMalformedJson(err)) {
    res.status(400).json({ error: "Malformed JSON body" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};

/** express.json() marks broken JSON bodies with this type. */
function isMalformedJson(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { type?: unknown }).type === "entity.parse.failed"
  );
}