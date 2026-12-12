import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { Prisma, type User } from "@prisma/client";
import type { UserRepository } from "../repositories/user.repository";
import { ConflictError, UnauthorizedError } from "../errors/app-errors";
import type { LoginInput, RegisterInput } from "../validation/auth.schemas";
import { EMAIL_TAKEN_MESSAGE } from "../errors/messages";

/** A user as the API shows it: never includes the password hash. */
export type PublicUser = Omit<User, "passwordHash">;

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN: SignOptions["expiresIn"] = "1h";
const GENERIC_LOGIN_ERROR = "Invalid email or password";

/**
 * Compared against when the email doesn't exist, so login takes roughly the
 * same time whether or not the account is real.
 */
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  /** Creates a USER account with a hashed password. */
  async register(input: RegisterInput): Promise<PublicUser> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new ConflictError(EMAIL_TAKEN_MESSAGE);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    try {
      const user = await this.users.create({
        name: input.name,
        email: input.email,
        passwordHash,
      });
      return toPublicUser(user);
    } catch (error) {
      // Two simultaneous sign-ups can both pass the check above;
      // the database unique constraint is the real guard.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(EMAIL_TAKEN_MESSAGE);
      }
      throw error;
    }
  }

  /** Checks credentials and returns a signed JWT with the user's id and role. */
  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = await this.users.findByEmail(input.email);

    // Always run bcrypt, even for unknown emails, to avoid a timing leak.
    const passwordMatches = await bcrypt.compare(
      input.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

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