import type { Event } from "@prisma/client";
import { ConflictError, NotFoundError } from "../errors/app-errors";
import { EVENT_NOT_FOUND_MESSAGE, eventCodeTakenMessage } from "../errors/messages";
import type {
  CreateEventData,
  EventRepository,
  EventSearchFilters,
  UpdateEventData,
} from "../repositories/event.repository";
import type { Clock } from "../utils/clock";

/** Business rules for managing and finding events. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  async create(data: CreateEventData): Promise<Event> {
    await this.ensureCodeIsFree(data.eventCode);
    return this.events.create(data);
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    await this.getEventOrThrow(id);

    if (data.eventCode !== undefined) {
      // The event may keep its own code; it just can't take someone else's
      await this.ensureCodeIsFree(data.eventCode, id);
    }
    return this.events.update(id, data);
  }

  async delete(id: string): Promise<void> {
    await this.getEventOrThrow(id);
    await this.events.delete(id);
  }

  /** Adds extra seats to an event (the amount is already validated as a whole number >= 1). */
  async addSeats(id: string, seats: number): Promise<Event> {
    await this.getEventOrThrow(id);
    return this.events.addSeats(id, seats);
  }

  /** Events that have not started yet, soonest first. */
  listUpcoming(): Promise<Event[]> {
    return this.events.findUpcoming(this.clock.now());
  }

  /** Events matching the filters (upcoming only, unless includePast), soonest first. */
  search(filters: EventSearchFilters): Promise<Event[]> {
    return this.events.search(filters, this.clock.now());
  }

  /** Finds an event or throws 404 (shared by update, delete and addSeats). */
  private async getEventOrThrow(id: string): Promise<Event> {
    const event = await this.events.findById(id);
    if (!event) {
      throw new NotFoundError(EVENT_NOT_FOUND_MESSAGE);
    }
    return event;
  }

  /** Business rule 1: event codes are unique. */
  private async ensureCodeIsFree(eventCode: string, ignoreEventId?: string): Promise<void> {
    const clash = await this.events.findByCode(eventCode);
    if (clash && clash.id !== ignoreEventId) {
      throw new ConflictError(eventCodeTakenMessage(eventCode));
    }
  }
}