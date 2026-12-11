import type { ZodType } from "zod";
import { ValidationError } from "../errors/app-errors";

/**
 * Validates request data with a Zod schema.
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

