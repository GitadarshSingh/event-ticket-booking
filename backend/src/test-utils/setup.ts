import { prisma } from "../db/prisma";
import { resetDatabase } from "./db";

/**
 * Runs automatically for every test file (see jest.config.js).
 * Each test starts with empty tables, so tests never affect each other.
 */
beforeEach(async () => {
  await resetDatabase();
});

/** Close the database connection when a test file finishes. */
afterAll(async () => {
  await prisma.$disconnect();
});