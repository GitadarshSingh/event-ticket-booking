import type { Event } from "@prisma/client";
import type { BookingRepository } from "../repositories/booking.repository";
import type { EventRepository } from "../repositories/event.repository";
import { BookingService } from "../services/booking.service";

const NOW = new Date("2030-06-01T12:00:00.000Z");

function makeEvent(seatsAvailable: number): Event {
  return {
    id: "event-1",
    eventCode: "CON-1",
    name: "Rock Night",
    venue: "Delhi Arena",
    category: "concert",
    dateTime: new Date("2030-07-01T18:00:00.000Z"),
    ticketPrice: 100,
    seatsAvailable,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function buildService(findById: jest.Mock) {
  const events = { findById } as unknown as EventRepository;
  const bookings = {
    createWithSeatDecrement: jest.fn().mockResolvedValue(null), // "not enough seats left"
  } as unknown as BookingRepository;
  return new BookingService(events, bookings, { now: () => NOW });
}

describe("BookingService when the seats disappear during booking", () => {
  it("reports the fresh seat count if someone else took the seats first", async () => {
    const findById = jest
      .fn()
      .mockResolvedValueOnce(makeEvent(5)) // first look: 5 seats, looks fine
      .mockResolvedValueOnce(makeEvent(1)); // after the failed update: only 1 left
    const service = buildService(findById);

    await expect(service.bookTickets("user-1", "event-1", 3)).rejects.toMatchObject({
      statusCode: 400,
      message: "Not enough seats available: 1 left, 3 requested",
    });
  });

  it("returns 404 if the event was deleted during booking", async () => {
    const findById = jest.fn().mockResolvedValueOnce(makeEvent(5)).mockResolvedValueOnce(null);
    const service = buildService(findById);

    await expect(service.bookTickets("user-1", "event-1", 3)).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    });
  });
});