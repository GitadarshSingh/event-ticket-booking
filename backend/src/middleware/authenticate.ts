import type { RequestHandler } from "express";
import type { Role } from "@prisma/client";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/app-errors";

/** The logged-in user, read from a valid JWT. */
export interface AuthUser {
  userId: string;
  role: Role;
}

// Tell TypeScript that every Express request may carry the logged-in user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Checks the "Authorization: Bearer <token>" header.
 * Valid token → puts the user on req.user and continues.
 * Missing, malformed, wrong-signature or expired token → 401.
 */
export function authenticate(jwtSecret: string): RequestHandler {
  return (req, _res, next) => {
    const token = extractBearerToken(req.headers.authorization);
    req.user = verifyToken(token, jwtSecret);
    next();
  };
}

/** Pulls the token out of "Bearer <token>", or throws 401. */
function extractBearerToken(header: string | undefined): string {
  if (!header) {
    throw new UnauthorizedError("Authentication token is missing");
  }

  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new UnauthorizedError("Authorization header must look like: Bearer <token>");
  }
  return token;
}

/** Verifies signature and expiry, then checks the payload has a user id and role. */
function verifyToken(token: string, jwtSecret: string): AuthUser {
  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError("Token has expired, please log in again");
    }
    throw new UnauthorizedError("Invalid token");
  }

  if (
    typeof payload === "string" ||
    typeof payload.userId !== "string" ||
    (payload.role !== "USER" && payload.role !== "ADMIN")
  ) {
    throw new UnauthorizedError("Invalid token");
  }

  return { userId: payload.userId, role: payload.role };
}