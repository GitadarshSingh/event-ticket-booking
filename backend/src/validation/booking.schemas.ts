import { z } from "zod";

/** Rules for POST /api/events/:id/book */
export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: "tickets must be a number" })
    .int("tickets must be a whole number")
    .min(1, "tickets must be at least 1"),
});