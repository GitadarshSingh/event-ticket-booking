import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { User } from "@prisma/client";
import type { UserRepository } from "../repositories/user.repository";
import { ConflictError, UnauthorizedError } from "../errors/app-errors";
import type { LoginInput, RegisterInput } from "../validation/auth.schemas";

/** A user as the API shows it: never includes the password hash. */
export type PublicUser = Omit<User, "passwordHash">;

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = "1h";
const GENERIC_LOGIN_ERROR = "Invalid email or password";

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  /** Creates a USER account with a hashed password. */
  async register(input: RegisterInput): Promise<PublicUser> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.users.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });
    return toPublicUser(user);
  }

  /** Checks credentials and returns a signed JWT with the user's id and role. */
  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = await this.users.findByEmail(input.email);
    const passwordMatches = user
      ? await bcrypt.compare(input.password, user.passwordHash)
      : false;

    // Same message for "no such email" and "wrong password", so attackers
    // cannot find out which emails are registered.
    if (!user || !passwordMatches) {
      throw new UnauthorizedError(GENERIC_LOGIN_ERROR);
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, this.jwtSecret, {
      expiresIn: TOKEN_EXPIRES_IN,
    });
    return { token, user: toPublicUser(user) };
  }
}

/** Copies only the safe fields, so the hash can never leak by accident. */
function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}