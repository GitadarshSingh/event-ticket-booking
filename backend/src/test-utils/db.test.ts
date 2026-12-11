import { prisma } from "../db/prisma";
import { resetDatabase } from "./db";

describe("resetDatabase", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("removes all bookings, events and users", async () => {
    // Arrange: put one row in every table
    const user = await prisma.user.create({
      data: { name: "Test User", email: "user@test.com", passwordHash: "hash" },
    });
    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-1",
        name: "Test Concert",
        venue: "Test Hall",
        category: "concert",
        dateTime: new Date("2030-01-01T18:00:00Z"),
        ticketPrice: 100,
        seatsAvailable: 10,
      },
    });
    await prisma.booking.create({
      data: { userId: user.id, eventId: event.id, tickets: 1, totalPrice: 100 },
    });

    // Act
    await resetDatabase();

    // Assert: every table is empty
    expect(await prisma.booking.count()).toBe(0);
    expect(await prisma.event.count()).toBe(0);
    expect(await prisma.user.count()).toBe(0);
  });
});