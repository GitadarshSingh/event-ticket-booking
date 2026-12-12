import type { Booking, Event } from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../errors/app-errors";
import { EVENT_NOT_FOUND_MESSAGE, EVENT_STARTED_MESSAGE } from "../errors/messages";
import type { BookingRepository, BookingWithEvent } from "../repositories/booking.repository";
import type { EventRepository } from "../repositories/event.repository";
import type { Clock } from "../utils/clock";
import { hasStarted } from "./event-rules";

const ALREADY_CANCELLED_MESSAGE = "Booking is already cancelled";

/** Business rules for booking and cancelling tickets. */
export class BookingService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const event = await this.events.findById(eventId);
    if (!event) {
      throw new NotFoundError(EVENT_NOT_FOUND_MESSAGE);
    }
    this.ensureBookable(event, tickets);

    const booking = await this.bookings.createWithSeatDecrement({
      userId,
      eventId,
      tickets,
      bookedAt: this.clock.now(),
    });
    if (booking) {
      return booking;
    }

    // Someone else took the seats between our check above and the atomic update.
    const latest = await this.events.findById(eventId);
    if (!latest) {
      throw new NotFoundError(EVENT_NOT_FOUND_MESSAGE);
    }
    throw new ValidationError(notEnoughSeatsMessage(latest.seatsAvailable, tickets));
  }

  /** The user's own bookings with event details, newest first. */
  getMyBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookings.findByUser(userId);
  }

  async cancelBooking(userId: string, bookingId: string): Promise<Booking> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking) {
      throw new NotFoundError("Booking not found");
    }
    this.ensureCancellable(booking, userId);

    const cancelled = await this.bookings.cancelAndReturnSeats(bookingId);
    if (!cancelled) {
      // Another request cancelled it between our check above and the atomic update.
      throw new ConflictError(ALREADY_CANCELLED_MESSAGE);
    }
    return cancelled;
  }

  /** Rules 2 and 3: the event must not have started, and enough seats must be left. */
  private ensureBookable(event: Event, tickets: number): void {
    if (hasStarted(event, this.clock.now())) {
      throw new ValidationError(EVENT_STARTED_MESSAGE);
    }
    if (tickets > event.seatsAvailable) {
      throw new ValidationError(notEnoughSeatsMessage(event.seatsAvailable, tickets));
    }
  }

  /** Rule 5: only the owner, only once, only before the event starts. */
  private ensureCancellable(booking: BookingWithEvent, userId: string): void {
    if (booking.userId !== userId) {
      throw new ForbiddenError("You can only cancel your own bookings");
    }
    if (booking.status === "CANCELLED") {
      throw new ConflictError(ALREADY_CANCELLED_MESSAGE);
    }
    if (hasStarted(booking.event, this.clock.now())) {
      throw new ValidationError(EVENT_STARTED_MESSAGE);
    }
  }
}

function notEnoughSeatsMessage(seatsLeft: number, requested: number): string {
  return `Not enough seats available: ${seatsLeft} left, ${requested} requested`;
}