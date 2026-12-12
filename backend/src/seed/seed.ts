import "../config/env"; // loads .env first, so Prisma knows which database to use
import bcrypt from "bcryptjs";
import { prisma } from "../db/prisma";
import { buildSeedEvents, SEED_USERS } from "./seed-data";

const SALT_ROUNDS = 10;

/** Creates the demo users, or refreshes them if they already exist. */
async function seedUsers(): Promise<void> {
  for (const { password, ...user } of SEED_USERS) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await prisma.user.upsert({
      where: { email: user.email },
      update: { ...user, passwordHash },
      create: { ...user, passwordHash },
    });
  }
}

/** Creates the demo events, or resets them (dates, seats) if they already exist. */
async function seedEvents(): Promise<void> {
  for (const event of buildSeedEvents(new Date())) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: event,
      create: event,
    });
  }
}

async function main(): Promise<void> {
  await seedUsers();
  await seedEvents();

  console.log("Seeded 2 users and 12 events into the development database.");
  for (const user of SEED_USERS) {
    console.log(`  ${user.role.padEnd(5)} ${user.email} / ${user.password}`);
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());