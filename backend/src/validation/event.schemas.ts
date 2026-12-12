import { z } from "zod";

export const EVENT_CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

/** Rules for POST /api/events (every field required). */
export const createEventSchema = z.object({
  eventCode: z.string({ error: "eventCode is required" }).trim().min(1, "eventCode is required"),
  name: z.string({ error: "name is required" }).trim().min(1, "name is required"),
  venue: z.string({ error: "venue is required" }).trim().min(1, "venue is required"),
  category: z.enum(EVENT_CATEGORIES, {
    error: "category must be one of: concert, conference, sports, theatre",
  }),
  dateTime: z.iso
    .datetime({ offset: true, error: "dateTime must be an ISO date-time, e.g. 2030-03-15T19:00:00Z" })
    .transform((value) => new Date(value)),
  ticketPrice: z
    .number({ error: "ticketPrice must be a number" })
    .min(0, "ticketPrice must be 0 or more"),
  seatsAvailable: z
    .number({ error: "seatsAvailable must be a number" })
    .int("seatsAvailable must be a whole number")
    .min(0, "seatsAvailable must be 0 or more"),
});

/** Rules for PUT /api/events/:id (any subset of fields, but at least one). */
export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

  /** Rules for POST /api/events/:id/add-seats */
export const addSeatsSchema = z.object({
  seats: z
    .number({ error: "seats must be a number" })
    .int("seats must be a whole number")
    .min(1, "seats must be at least 1"),
});