import type { PrismaClient, User } from "@prisma/client";
import { ConflictError } from "../errors/app-errors";
import { EMAIL_TAKEN_MESSAGE } from "../errors/messages";
import { isUniqueConstraintViolation } from "./prisma-errors";
import type { CreateUserData, UserRepository } from "./user.repository";

/** UserRepository backed by Prisma (the real database). */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      return await this.prisma.user.create({ data });
    } catch (error) {
      // Two sign-ups can pass the service's "is this email free?" check at the
      // same moment; the database's UNIQUE rule is the final judge.
      if (isUniqueConstraintViolation(error)) {
        throw new ConflictError(EMAIL_TAKEN_MESSAGE);
      }
      throw error;
    }
  }
}