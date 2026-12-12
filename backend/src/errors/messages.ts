/**
 * Error messages used by more than one layer, kept in one place
 * so they can never drift apart.
 */
export const EMAIL_TAKEN_MESSAGE = "Email is already registered";
export const EVENT_NOT_FOUND_MESSAGE = "Event not found";
export const EVENT_STARTED_MESSAGE = "Event has already started";

export function eventCodeTakenMessage(eventCode: string): string {
  return `Event code "${eventCode}" already exists`;
}