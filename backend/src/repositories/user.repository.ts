import type { Role, User } from "@prisma/client";

/** Data needed to create a user (password is already hashed by the service). */
export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  role?: Role;
}

/** Everything the app needs to read and write users. */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
}