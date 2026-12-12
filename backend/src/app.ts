import cors from "cors";
import express from "express";
import { getJwtSecret } from "./config/env";
import { prisma } from "./db/prisma";
import { AuthController } from "./controllers/auth.controller";
import { BookingController } from "./controllers/booking.controller";
import { EventController } from "./controllers/event.controller";
import { authenticate } from "./middleware/authenticate";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { PrismaBookingRepository } from "./repositories/prisma-booking.repository";
import { PrismaEventRepository } from "./repositories/prisma-event.repository";
import { PrismaUserRepository } from "./repositories/prisma-user.repository";
import { createAuthRouter } from "./routes/auth.routes";
import { createBookingRouter } from "./routes/booking.routes";
import { createEventRouter } from "./routes/event.routes";
import { healthRouter } from "./routes/health.routes";
import { AuthService } from "./services/auth.service";
import { BookingService } from "./services/booking.service";
import { EventService } from "./services/event.service";
import { SystemClock, type Clock } from "./utils/clock";

export interface AppOptions {
  /** Defaults to the real clock; tests pass a fixed one. */
  clock?: Clock;
}

/**
 * Builds the Express app WITHOUT starting the server,
 * so tests can use it directly through Supertest.
 */
export function createApp(options: AppOptions = {}) {
  const app = express();
  // Allow the frontend (a different port) to call this API
  app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" }));
  app.use(express.json());

  const clock = options.clock ?? new SystemClock();
  const jwtSecret = getJwtSecret();
  const auth = authenticate(jwtSecret);

  // Wire dependencies by hand (what Spring's @Autowired does automatically)
  const eventRepository = new PrismaEventRepository(prisma);
  const authController = new AuthController(
    new AuthService(new PrismaUserRepository(prisma), jwtSecret),
  );
  const eventController = new EventController(new EventService(eventRepository, clock));
  const bookingController = new BookingController(
    new BookingService(eventRepository, new PrismaBookingRepository(prisma), clock),
  );

  app.use("/api", healthRouter);
  app.use("/api/auth", createAuthRouter(authController));
  app.use("/api/events", createEventRouter(eventController, auth));
  app.use("/api", createBookingRouter(bookingController, auth));

  // These two must come last, in this order
  app.use(notFoundHandler); // no route matched → 404
  app.use(errorHandler); // any error → { error: "..." }

  return app;
}