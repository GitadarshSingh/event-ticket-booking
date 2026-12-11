import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { prisma } from "../db/prisma";

let counter = 0;

/**
 * Creates a real user in the test database and returns a ready-to-use
 * "Authorization" header value for them. Saves every test from registering
 * and logging in through the API.
 */
export async function createUserWithToken(role: Role = "USER") {
  counter += 1;
  const user = await prisma.user.create({
    data: {
      name: `${role} user ${counter}`,
      email: `${role.toLowerCase()}${counter}@test.com`,
      passwordHash: "not-used-in-these-tests",
      role,
    },
  });

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET as string, {
    expiresIn: "1h",
  });

  return { user, authHeader: `Bearer ${token}` };
}