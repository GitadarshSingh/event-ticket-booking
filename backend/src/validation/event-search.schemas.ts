import { z } from "zod";
import { EVENT_CATEGORIES } from "./event.schemas";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

/**
 * A date from the query string: "2030-03-15" or "2030-03-15T19:00:00Z".
 * A date-only value for an END date means "until the end of that day".
 */
function dateParam(field: string, options: { endOfDay: boolean }) {
  return z
    .string()
    .refine((value) => DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value)), {
      message: `${field} must be a valid date, e.g. 2030-03-15 or 2030-03-15T19:00:00Z`,
    })
    .transform((value) => {
      const date = new Date(value);
      const isDateOnly = !value.includes("T");
      return options.endOfDay && isDateOnly ? new Date(date.getTime() + DAY_IN_MS - 1) : date;
    });
}

/** Rules for GET /api/events/search (every filter is optional). */
export const eventSearchSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z
      .enum(EVENT_CATEGORIES, {
        error: "category must be one of: concert, conference, sports, theatre",
      })
      .optional(),
    dateFrom: dateParam("dateFrom", { endOfDay: false }).optional(),
    dateTo: dateParam("dateTo", { endOfDay: true }).optional(),
    minPrice: z.coerce
      .number({ error: "minPrice must be a number" })
      .min(0, "minPrice must be 0 or more")
      .optional(),
    maxPrice: z.coerce
      .number({ error: "maxPrice must be a number" })
      .min(0, "maxPrice must be 0 or more")
      .optional(),
    includePast: z
      .enum(["true", "false"], { error: "includePast must be true or false" })
      .transform((value) => value === "true")
      .optional(),
  })
  .refine((f) => f.minPrice === undefined || f.maxPrice === undefined || f.minPrice <= f.maxPrice, {
    message: "minPrice cannot be greater than maxPrice",
  })
  .refine((f) => f.dateFrom === undefined || f.dateTo === undefined || f.dateFrom <= f.dateTo, {
    message: "dateFrom cannot be after dateTo",
  });