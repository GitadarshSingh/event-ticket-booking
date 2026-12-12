import type { Booking, PrismaClient } from "@prisma/client";
import type {
  BookingRepository,
  BookingWithEvent,
  CreateBookingData,
} from "./booking.repository";

// SQLite handles one write at a time, so give busy moments extra patience
const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 10_000 };

// Bookings are always read together with their event
const WITH_EVENT = { event: true } as const;

/** BookingRepository backed by Prisma (the real database). */
export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findById(id: string): Promise<BookingWithEvent | null> {
    return this.prisma.booking.findUnique({ where: { id }, include: WITH_EVENT });
  }

  findByUser(userId: string): Promise<BookingWithEvent[]> {
    return this.prisma.booking.findMany({
      where: { userId },
      include: WITH_EVENT,
      orderBy: { bookedAt: "desc" },
    });
  }

  createWithSeatDecrement(data: CreateBookingData): Promise<Booking | null> {
    return this.prisma.$transaction(async (tx) => {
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
    }, TRANSACTION_OPTIONS);
  }

  cancelAndReturnSeats(bookingId: string): Promise<Booking | null> {
    return this.prisma.$transaction(async (tx) => {
      // Step 1: flip CONFIRMED → CANCELLED in one command. If two cancel
      // requests arrive together, only one of them matches this condition.
      const cancelled = await tx.booking.updateMany({
        where: { id: bookingId, status: "CONFIRMED" },
        data: { status: "CANCELLED" },
      });
      if (cancelled.count === 0) {
        return null;
      }

      // Step 2: give the tickets back. If this fails, Step 1 is rolled back too.
      const booking = await tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      return booking;
    }, TRANSACTION_OPTIONS);
  }
}

/** price x tickets, rounded to 2 decimals (avoids results like 299.96999999999997). */
function calculateTotalPrice(ticketPrice: number, tickets: number): number {
  return Math.round(ticketPrice * tickets * 100) / 100;
}