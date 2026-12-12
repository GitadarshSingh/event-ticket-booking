import type { Booking, Event } from "@prisma/client";

/** A booking together with its event details (used by "My Bookings"). */
export type BookingWithEvent = Booking & { event: Event };

/** Data needed to book tickets. */
export interface CreateBookingData {
  userId: string;
  eventId: string;
  tickets: number;
  /** When the booking is made (comes from the injected Clock). */
  bookedAt: Date;
}

/** Everything the app needs to read and write bookings. */
export interface BookingRepository {
  findById(id: string): Promise<BookingWithEvent | null>;
  /** A user's bookings, newest first. */
  findByUser(userId: string): Promise<BookingWithEvent[]>;
  /**
   * In ONE transaction: take the seats only if enough are left, then save the
   * booking with the price read at that moment.
   * Returns null (and changes nothing) when there are not enough seats.
   */
  createWithSeatDecrement(data: CreateBookingData): Promise<Booking | null>;
  /**
   * In ONE transaction: mark a CONFIRMED booking as CANCELLED and give its
   * tickets back to the event.
   * Returns null (and changes nothing) if the booking was not CONFIRMED any more.
   */
  cancelAndReturnSeats(bookingId: string): Promise<Booking | null>;
}