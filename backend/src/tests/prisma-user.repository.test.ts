import type { PrismaClient } from "@prisma/client";
import { prisma } from "../db/prisma";
import { PrismaUserRepository } from "../repositories/prisma-user.repository";

const repository = new PrismaUserRepository(prisma);
const newUser = { name: "Asha Verma", email: "asha@example.com", passwordHash: "hash" };

describe("PrismaUserRepository", () => {
  it("finds a user by id and by email", async () => {
    const created = await repository.create(newUser);

    expect((await repository.findById(created.id))?.email).toBe(newUser.email);
    expect((await repository.findByEmail(newUser.email))?.id).toBe(created.id);
  });

  it("returns null when the user does not exist", async () => {
    expect(await repository.findById("does-not-exist")).toBeNull();
    expect(await repository.findByEmail("nobody@example.com")).toBeNull();
  });

  it("turns a duplicate email into a 409 (two sign-ups racing past the service check)", async () => {
    await repository.create(newUser);

    await expect(repository.create({ ...newUser, name: "Someone Else" })).rejects.toMatchObject({
      statusCode: 409,
      message: "Email is already registered",
    });
    expect(await prisma.user.count()).toBe(1);
  });

  it("lets other database errors through unchanged", async () => {
    // A fake Prisma client whose create() fails with a plain error (not a duplicate)
    const brokenPrisma = {
      user: { create: jest.fn().mockRejectedValue(new Error("db is down")) },
    } as unknown as PrismaClient;

    await expect(new PrismaUserRepository(brokenPrisma).create(newUser)).rejects.toThrow(
      "db is down",
    );
  });
});