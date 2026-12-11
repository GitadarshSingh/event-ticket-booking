import type { Event, PrismaClient } from "@prisma/client";
import type { CreateEventData, EventRepository, UpdateEventData } from "./event.repository";

/** EventRepository backed by Prisma (the real database). */
export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: CreateEventData): Promise<Event> {
    return this.prisma.event.create({ data });
  }

  findById(id: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { id } });
  }

  findByCode(eventCode: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  update(id: string, data: UpdateEventData): Promise<Event> {
    return this.prisma.event.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.event.delete({ where: { id } });
  }

  // The next three are built with TDD in later prompts.
  findUpcoming(): Promise<Event[]> {
    throw new Error("Not implemented yet (Prompt 7)");
  }

  search(): Promise<Event[]> {
    throw new Error("Not implemented yet (Prompt 7)");
  }

  addSeats(): Promise<Event> {
    throw new Error("Not implemented yet (Prompt 8)");
  }
}