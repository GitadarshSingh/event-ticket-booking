import type { RequestHandler } from "express";
import { NotFoundError } from "../errors/app-errors";

/** Catches any request that matched no route and turns it into a JSON 404. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
};