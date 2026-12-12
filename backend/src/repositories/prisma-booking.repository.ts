import type { Booking, PrismaClient } from "@prisma/client";
import type {
  BookingRepository,
  BookingWithEvent,
  CreateBookingData,
} from "./booking.repository";

/** BookingRepository backed by Prisma (the real database). */
export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  createWithSeatDecrement(data: CreateBookingData): Promise<Booking | null> {
    return this.prisma.$transaction(
      async (tx) => {
        // Step 1: take the seats ONLY IF enough are left. The check and the
        // decrease happen in one database command, so two buyers can never
        // both get the last seats and seatsAvailable can never go below 0.
        const taken = await tx.event.updateMany({
          where: { id: data.eventId, seatsAvailable: { gte: data.tickets } },
          data: { seatsAvailable: { decrement: data.tickets } },
        });
        if (taken.count === 0) {
          return null;
        }

        // Step 2: read the price inside the same transaction (= price at booking
        // time) and save the booking. If this fails, Step 1 is rolled back too.
        const event = await tx.event.findUniqueOrThrow({ where: { id: data.eventId } });
        return tx.booking.create({
          data: {
            userId: data.userId,
            eventId: data.eventId,
            tickets: data.tickets,
            totalPrice: calculateTotalPrice(event.ticketPrice, data.tickets),
            bookedAt: data.bookedAt,
          },
        });
      },
      // SQLite handles one write at a time, so give busy moments extra patience
      { maxWait: 10_000, timeout: 10_000 },
    );
  }

  // The next three are built with TDD in Prompt 10.
  findById(): Promise<BookingWithEvent | null> {
    throw new Error("Not implemented yet (Prompt 10)");
  }

  findByUser(): Promise<BookingWithEvent[]> {
    throw new Error("Not implemented yet (Prompt 10)");
  }

  cancelAndReturnSeats(): Promise<Booking> {
    throw new Error("Not implemented yet (Prompt 10)");
  }
}

/** price x tickets, rounded to 2 decimals (avoids results like 299.96999999999997). */
function calculateTotalPrice(ticketPrice: number, tickets: number): number {
  return Math.round(ticketPrice * tickets * 100) / 100;
}