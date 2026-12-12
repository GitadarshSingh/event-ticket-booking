import type { ZodType } from "zod";
import { ValidationError } from "../errors/app-errors";

/**
 * Validates request data (body or query) with a Zod schema.
 * Returns the typed, cleaned data, or throws a 400 ValidationError
 * with the first problem found. Shared by every controller.
 */
export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ValidationError(result.error.issues[0]?.message ?? "Invalid request");
  }
  return result.data;
}

/** Drops query parameters sent empty (e.g. "?name=&venue=") so they act as "no filter". */
export function withoutBlankValues(query: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ""));
}