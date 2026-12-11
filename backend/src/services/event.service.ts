import type { Event } from "@prisma/client";
import { ConflictError, NotFoundError } from "../errors/app-errors";
import type {
  CreateEventData,
  EventRepository,
  UpdateEventData,
} from "../repositories/event.repository";

/** Business rules for creating, updating and deleting events. */
export class EventService {
  constructor(private readonly events: EventRepository) {}

  async create(data: CreateEventData): Promise<Event> {
    await this.ensureCodeIsFree(data.eventCode);
    return this.events.create(data);
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    const existing = await this.events.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    if (data.eventCode !== undefined) {
      // The event may keep its own code; it just can't take someone else's
      await this.ensureCodeIsFree(data.eventCode, id);
    }
    return this.events.update(id, data);
  }

  async delete(id: string): Promise<void> {
    const existing = await this.events.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found");
    }
    await this.events.delete(id);
  }

  /** Business rule 1: event codes are unique. */
  private async ensureCodeIsFree(eventCode: string, ignoreEventId?: string): Promise<void> {
    const clash = await this.events.findByCode(eventCode);
    if (clash && clash.id !== ignoreEventId) {
      throw new ConflictError(`Event code "${eventCode}" already exists`);
    }
  }
}