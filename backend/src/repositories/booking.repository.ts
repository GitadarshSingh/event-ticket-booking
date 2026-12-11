import type { Booking, Event } from "@prisma/client";

/** A booking together with its event details (used by "My Bookings"). */
export type BookingWithEvent = Booking & { event: Event };

/** Data needed to book tickets. */
export interface CreateBookingData {
  userId: string;
  eventId: string;
  tickets: number;
}

/** Everything the app needs to read and write bookings. */
export interface BookingRepository {
  findById(id: string): Promise<BookingWithEvent | null>;
  /** A user's bookings, newest first. */
  findByUser(userId: string): Promise<BookingWithEvent[]>;
  /**
   * Atomically reduces the event's seats and creates the booking
   * (one transaction, so seats can never go below zero).
   */
  createWithSeatDecrement(data: CreateBookingData): Promise<Booking>;
  /**
   * Atomically marks the booking CANCELLED and returns its tickets
   * to the event's available seats.
   */
  cancelAndReturnSeats(bookingId: string): Promise<Booking>;
}