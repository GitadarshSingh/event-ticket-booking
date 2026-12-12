import type { Request } from "express";
import { UnauthorizedError } from "../errors/app-errors";

/** Reads the ":id" part of the URL (routes using this always have it). */
export function getIdParam(req: Request): string {
  return (req.params as { id: string }).id;
}

/** The logged-in user's id. Routes using this must run after `authenticate`. */
export function getUserId(req: Request): string {
  if (!req.user) {
    throw new UnauthorizedError("Authentication token is missing");
  }
  return req.user.userId;
}