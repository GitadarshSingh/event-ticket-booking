import type { Event, Prisma, PrismaClient } from "@prisma/client";
import { ConflictError } from "../errors/app-errors";
import { eventCodeTakenMessage } from "../errors/messages";
import type {
  CreateEventData,
  EventRepository,
  EventSearchFilters,
  UpdateEventData,
} from "./event.repository";
import { isUniqueConstraintViolation } from "./prisma-errors";

/** EventRepository backed by Prisma (the real database). */
export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateEventData): Promise<Event> {
    try {
      return await this.prisma.event.create({ data });
    } catch (error) {
      throw translateDuplicateCode(error, data.eventCode);
    }
  }

  findById(id: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { id } });
  }

  findByCode(eventCode: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    try {
      return await this.prisma.event.update({ where: { id }, data });
    } catch (error) {
      throw translateDuplicateCode(error, data.eventCode);
    }
  }

  async delete(id: string): Promise<void> {
    await this.prisma.event.delete({ where: { id } });
  }

  findUpcoming(now: Date): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: "asc" },
    });
  }

  search(filters: EventSearchFilters, now: Date): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: buildSearchWhere(filters, now),
      orderBy: { dateTime: "asc" },
    });
  }

  /** Adds seats inside the database in one step, so simultaneous calls never lose an update. */
  addSeats(id: string, seats: number): Promise<Event> {
    return this.prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  }
}

/**
 * Two admins can pass the service's "is this code free?" check at the same moment.
 * The database's UNIQUE rule then rejects the second write; we turn that into the
 * same 409 the service would have given. Any other error is passed on untouched.
 */
function translateDuplicateCode(error: unknown, eventCode: string | undefined): unknown {
  if (eventCode !== undefined && isUniqueConstraintViolation(error)) {
    return new ConflictError(eventCodeTakenMessage(eventCode));
  }
  return error;
}

/**
 * Turns the search filters into a Prisma query.
 * Prisma ignores any filter whose value is undefined, and SQLite's LIKE
 * (used by "contains") is case-insensitive for English letters.
 */
function buildSearchWhere(filters: EventSearchFilters, now: Date): Prisma.EventWhereInput {
  return {
    name: { contains: filters.name },
    venue: { contains: filters.venue },
    category: filters.category,
    dateTime: {
      gt: filters.includePast ? undefined : now,
      gte: filters.dateFrom,
      lte: filters.dateTo,
    },
    ticketPrice: { gte: filters.minPrice, lte: filters.maxPrice },
  };
}