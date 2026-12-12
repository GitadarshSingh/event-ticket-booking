import { prisma } from "../db/prisma";
import { PrismaEventRepository } from "../repositories/prisma-event.repository";

const repository = new PrismaEventRepository(prisma);

const eventData = {
  eventCode: "CON-001",
  name: "Rock Night",
  venue: "Delhi Arena",
  category: "concert" as const,
  dateTime: new Date("2030-07-01T18:00:00Z"),
  ticketPrice: 500,
  seatsAvailable: 100,
};

describe("PrismaEventRepository and duplicate event codes", () => {
  it("turns a duplicate code on create into a 409", async () => {
    await repository.create(eventData);

    await expect(repository.create({ ...eventData, name: "Another" })).rejects.toMatchObject({
      statusCode: 409,
      message: 'Event code "CON-001" already exists',
    });
    expect(await prisma.event.count()).toBe(1);
  });

  it("turns taking another event's code on update into a 409", async () => {
    await repository.create(eventData);
    const second = await repository.create({ ...eventData, eventCode: "CON-002" });

    await expect(repository.update(second.id, { eventCode: "CON-001" })).rejects.toMatchObject({
      statusCode: 409,
      message: 'Event code "CON-001" already exists',
    });
  });

  it("lets other database errors through unchanged (updating a missing event)", async () => {
    await expect(repository.update("does-not-exist", { name: "New name" })).rejects.toThrow();
  });
});