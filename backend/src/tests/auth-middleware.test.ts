import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import { authenticate } from "../middleware/authenticate";
import { requireAdmin } from "../middleware/require-admin";
import { errorHandler } from "../middleware/error-handler";

const SECRET = process.env.JWT_SECRET as string;

/** Tiny test-only app: one route for any logged-in user, one for admins only. */
function buildTestApp() {
  const app = express();
  const auth = authenticate(SECRET);

  app.get("/protected", auth, (req, res) => {
    res.json({ user: req.user });
  });
  app.get("/admin-only", auth, requireAdmin, (_req, res) => {
    res.json({ ok: true });
  });

  app.use(errorHandler);
  return app;
}

const app = buildTestApp();
const userToken = jwt.sign({ userId: "user-1", role: "USER" }, SECRET, { expiresIn: "1h" });
const adminToken = jwt.sign({ userId: "admin-1", role: "ADMIN" }, SECRET, { expiresIn: "1h" });

describe("authenticate middleware", () => {
  it("lets a valid token through and exposes the user to the route", async () => {
    const res = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ userId: "user-1", role: "USER" });
  });

  it.each([
    ["no Authorization header", undefined],
    ["a header without the Bearer prefix", `Token ${userToken}`],
    ["Bearer with no token", "Bearer"],
    ["a malformed token", "Bearer not-a-real-jwt"],
    ["a token signed with a different secret", `Bearer ${jwt.sign({ userId: "x", role: "USER" }, "wrong-secret")}`],
    ["a token without a user id", `Bearer ${jwt.sign({ role: "USER" }, SECRET)}`],
  ])("returns 401 for %s", async (_label, header) => {
    let req = request(app).get("/protected");
    if (header !== undefined) {
      req = req.set("Authorization", header);
    }
    const res = await req;

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it("returns 401 with a clear message for an expired token", async () => {
    const oneMinuteAgo = Math.floor(Date.now() / 1000) - 60;
    const expiredToken = jwt.sign({ userId: "user-1", role: "USER", exp: oneMinuteAgo }, SECRET);

    const res = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/expired/i);
  });
});

describe("requireAdmin middleware", () => {
  it("lets an admin through", async () => {
    const res = await request(app)
      .get("/admin-only")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it("returns 403 for a normal user", async () => {
    const res = await request(app)
      .get("/admin-only")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/admin/i);
  });

  it("returns 401 (not 403) when there is no token at all", async () => {
    const res = await request(app).get("/admin-only");

    expect(res.status).toBe(401);
  });
});