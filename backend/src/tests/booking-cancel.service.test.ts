import type { BookingRepository, BookingWithEvent } from "../repositories/booking.repository";
import type { EventRepository } from "../repositories/event.repository";
import { BookingService } from "../services/booking.service";

const NOW = new Date("2030-06-01T12:00:00.000Z");

function makeConfirmedBooking(): BookingWithEvent {
  return {
    id: "booking-1",
    userId: "user-1",
    eventId: "event-1",
    tickets: 2,
    totalPrice: 200,
    status: "CONFIRMED",
    bookedAt: NOW,
    event: {
      id: "event-1",
      eventCode: "CON-1",
      name: "Rock Night",
      venue: "Delhi Arena",
      category: "concert",
      dateTime: new Date("2030-07-01T18:00:00.000Z"),
      ticketPrice: 100,
      seatsAvailable: 8,
      createdAt: NOW,
      updatedAt: NOW,
    },
  };
}

describe("BookingService.cancelBooking when another request cancels first", () => {
  it("returns 409 if the booking was cancelled between our check and the atomic update", async () => {
    const bookings = {
      findById: jest.fn().mockResolvedValue(makeConfirmedBooking()), // looks CONFIRMED
      cancelAndReturnSeats: jest.fn().mockResolvedValue(null), // but someone was faster
    } as unknown as BookingRepository;
    const service = new BookingService({} as EventRepository, bookings, { now: () => NOW });

    await expect(service.cancelBooking("user-1", "booking-1")).rejects.toMatchObject({
      statusCode: 409,
      message: "Booking is already cancelled",
    });
  });
});