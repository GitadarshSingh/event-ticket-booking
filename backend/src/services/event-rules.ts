import type { Event } from "@prisma/client";

/**
 * An event counts as started from its start time onward
 * (starting exactly "now" is already too late to book or cancel).
 */
export function hasStarted(event: Pick<Event, "dateTime">, now: Date): boolean {
  return event.dateTime <= now;
}