import { Prisma } from "@prisma/client";

/** Prisma's error code for "a UNIQUE column already has this value". */
const UNIQUE_CONSTRAINT_CODE = "P2002";

/** True when the database refused a write because it would create a duplicate. */
export function isUniqueConstraintViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_CODE
  );
}