import { prisma } from "../db/prisma";

/**
 * Empties every table so each test starts with a clean database.
 * Order matters: bookings point to users and events, so delete them first.
 */
export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.booking.deleteMany(),
    prisma.event.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}