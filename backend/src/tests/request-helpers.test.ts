import type { Request } from "express";
import { getIdParam, getUserId } from "../controllers/request-helpers";
import { UnauthorizedError } from "../errors/app-errors";

/** A tiny stand-in for an Express request with only the parts we need. */
const fakeRequest = (parts: object) => parts as unknown as Request;

describe("request helpers", () => {
  it("getIdParam reads the :id part of the URL", () => {
    expect(getIdParam(fakeRequest({ params: { id: "abc-123" } }))).toBe("abc-123");
  });

  it("getUserId returns the logged-in user's id", () => {
    const req = fakeRequest({ user: { userId: "user-1", role: "USER" } });

    expect(getUserId(req)).toBe("user-1");
  });

  it("getUserId throws 401 when there is no logged-in user", () => {
    expect(() => getUserId(fakeRequest({}))).toThrow(UnauthorizedError);
  });
});