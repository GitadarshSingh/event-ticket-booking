import type { Request, Response } from "express";
import type { BookingService } from "../services/booking.service";
import { bookTicketsSchema } from "../validation/booking.schemas";
import { parseBody } from "../validation/parse-body";
import { getIdParam, getUserId } from "./request-helpers";

/** HTTP layer for bookings. */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request, res: Response): Promise<void> => {
    const { tickets } = parseBody(bookTicketsSchema, req.body);
    const booking = await this.bookingService.bookTickets(getUserId(req), getIdParam(req), tickets);
    res.status(201).json({ booking });
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const bookings = await this.bookingService.getMyBookings(getUserId(req));
    res.status(200).json({ bookings });
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingService.cancelBooking(getUserId(req), getIdParam(req));
    res.status(200).json({ booking });
  };
}