import { PrismaClient } from "@prisma/client";

/** One shared Prisma client for the whole app (avoids opening many DB connections). */
export const prisma = new PrismaClient();