import type { RequestHandler } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/app-errors";

/** Use AFTER authenticate: lets only ADMIN users continue. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) {
    throw new UnauthorizedError("Authentication token is missing");
  }
  if (req.user.role !== "ADMIN") {
    throw new ForbiddenError("Admin access required");
  }
  next();
};