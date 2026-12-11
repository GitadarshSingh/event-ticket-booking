import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createApp } from "../app";
import { prisma } from "../db/prisma";

const app = createApp();

const validUser = {
  name: "Asha Verma",
  email: "asha@example.com",
  password: "secret123",
};

const GENERIC_LOGIN_ERROR = "Invalid email or password";

describe("POST /api/auth/register", () => {
  it("creates a user with role USER and returns 201 without the password hash", async () => {
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: validUser.name,
      email: validUser.email,
      role: "USER",
    });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(res.body.user).not.toHaveProperty("password");
  });

  it("stores the password hashed, never as plain text", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const saved = await prisma.user.findUnique({ where: { email: validUser.email } });
    expect(saved).not.toBeNull();
    expect(saved!.passwordHash).not.toBe(validUser.password);
    expect(await bcrypt.compare(validUser.password, saved!.passwordHash)).toBe(true);
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validUser, name: "Someone Else" });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/email/i);
  });

  it.each([
    ["name is missing", { email: "a@b.com", password: "secret123" }],
    ["name is blank", { name: "   ", email: "a@b.com", password: "secret123" }],
    ["email is invalid", { name: "Asha", email: "not-an-email", password: "secret123" }],
    ["password is missing", { name: "Asha", email: "a@b.com" }],
    ["password is shorter than 8 characters", { name: "Asha", email: "a@b.com", password: "short" }],
  ])("returns 400 when %s", async (_label, body) => {
    const res = await request(app).post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(await prisma.user.count()).toBe(0);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(validUser);
  });

  it("returns 200 and a JWT containing the user id and role", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));

    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET as string) as jwt.JwtPayload;
    const saved = await prisma.user.findUnique({ where: { email: validUser.email } });
    expect(payload.userId).toBe(saved!.id);
    expect(payload.role).toBe("USER");
  });

  it("returns 401 with a generic message for a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: GENERIC_LOGIN_ERROR });
  });

  it("returns 401 with the same generic message for an unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "secret123" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: GENERIC_LOGIN_ERROR });
  });

  it("returns 400 when email or password is missing", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: validUser.email });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});