import express from "express";
import request from "supertest";
import { createApp } from "../app";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../errors/app-errors";
import { errorHandler } from "../middleware/error-handler";

/** Test-only app whose single route throws the given error. */
function appThatThrows(makeError: () => Error) {
  const app = express();
  app.get("/boom", () => {
    throw makeError();
  });
  app.use(errorHandler);
  return app;
}

describe("central error handler", () => {
  it.each([
    ["ValidationError", () => new ValidationError("Bad input"), 400, "Bad input"],
    ["UnauthorizedError", () => new UnauthorizedError("Please log in"), 401, "Please log in"],
    ["ForbiddenError", () => new ForbiddenError("Not allowed"), 403, "Not allowed"],
    ["NotFoundError", () => new NotFoundError("Event not found"), 404, "Event not found"],
    ["ConflictError", () => new ConflictError("Already exists"), 409, "Already exists"],
  ])("turns a %s into the right status with { error }", async (_name, makeError, status, message) => {
    const res = await request(appThatThrows(makeError)).get("/boom");

    expect(res.status).toBe(status);
    expect(res.body).toEqual({ error: message });
  });

  it("returns 500 with a safe message for unexpected errors", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});

    const res = await request(appThatThrows(() => new Error("secret db details"))).get("/boom");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Something went wrong" });
    spy.mockRestore();
  });

  it("returns 404 JSON for an unknown route", async () => {
    const res = await request(createApp()).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it("returns 400 JSON for a malformed JSON body", async () => {
    const res = await request(createApp())
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": ');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Malformed JSON body" });
  });
});