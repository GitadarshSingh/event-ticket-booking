import { Router, type RequestHandler } from "express";
import type { BookingController } from "../controllers/booking.controller";

/** Booking routes (mounted at /api). Every one needs a login. */
export function createBookingRouter(controller: BookingController, auth: RequestHandler): Router {
  const router = Router();
  router.post("/events/:id/book", auth, controller.book);
  router.get("/bookings/me", auth, controller.listMine);
  router.post("/bookings/:id/cancel", auth, controller.cancel);
  return router;
}