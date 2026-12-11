import express from "express";
import { getJwtSecret } from "./config/env";
import { prisma } from "./db/prisma";
import { AuthController } from "./controllers/auth.controller";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { PrismaUserRepository } from "./repositories/prisma-user.repository";
import { createAuthRouter } from "./routes/auth.routes";
import { healthRouter } from "./routes/health.routes";
import { AuthService } from "./services/auth.service";

/**
 * Builds the Express app WITHOUT starting the server,
 * so tests can use it directly through Supertest.
 */
export function createApp() {
  const app = express();
  app.use(express.json());

  // Wire dependencies by hand (what Spring's @Autowired does automatically)
  const userRepository = new PrismaUserRepository(prisma);
  const authService = new AuthService(userRepository, getJwtSecret());
  const authController = new AuthController(authService);

  app.use("/api", healthRouter);
  app.use("/api/auth", createAuthRouter(authController));

  // These two must come last, in this order
  app.use(notFoundHandler); // no route matched → 404
  app.use(errorHandler); // any error → { error: "..." }

  return app;
}