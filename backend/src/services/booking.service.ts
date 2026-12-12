import type { Booking, Event } from "@prisma/client";
import { NotFoundError, ValidationError } from "../errors/app-errors";
import type { BookingRepository } from "../repositories/booking.repository";
import type { EventRepository } from "../repositories/event.repository";
import type { Clock } from "../utils/clock";

/** Business rules for booking tickets. */
export class BookingService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const event = await this.events.findById(eventId);
    if (!event) {
      throw new NotFoundError("Event not found");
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
      throw new NotFoundError("Event not found");
    }
    throw new ValidationError(notEnoughSeatsMessage(latest.seatsAvailable, tickets));
  }

  /** Rules 2 and 3: the event must not have started, and enough seats must be left. */
  private ensureBookable(event: Event, tickets: number): void {
    if (event.dateTime <= this.clock.now()) {
      throw new ValidationError("Event has already started");
    }
    if (tickets > event.seatsAvailable) {
      throw new ValidationError(notEnoughSeatsMessage(event.seatsAvailable, tickets));
    }
  }
}

function notEnoughSeatsMessage(seatsLeft: number, requested: number): string {
  return `Not enough seats available: ${seatsLeft} left, ${requested} requested`;
}