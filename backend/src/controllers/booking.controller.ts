import type { Request, Response } from "express";
import { UnauthorizedError } from "../errors/app-errors";
import type { BookingService } from "../services/booking.service";
import { bookTicketsSchema } from "../validation/booking.schemas";
import { parseBody } from "../validation/parse-body";

/** The logged-in user's id (this route always runs after `authenticate`). */
function getUserId(req: Request): string {
  if (!req.user) {
    throw new UnauthorizedError("Authentication token is missing");
  }
  return req.user.userId;
}

/** Reads the ":id" part of the URL. */
function getEventId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** HTTP layer for bookings. */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request, res: Response): Promise<void> => {
    const { tickets } = parseBody(bookTicketsSchema, req.body);
    const booking = await this.bookingService.bookTickets(getUserId(req), getEventId(req), tickets);
    res.status(201).json({ booking });
  };
}