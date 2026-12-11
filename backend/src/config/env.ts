import dotenv from "dotenv";

// Load .env for local dev (tests already get .env.test from dotenv-cli)
dotenv.config({ quiet: true });

/** Reads the JWT secret and fails fast if it is missing. */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set. Add it to your .env file.");
  }
  return secret;
}