import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/app-errors";
import { requireAdmin } from "../middleware/require-admin";

describe("requireAdmin when authenticate did not run", () => {
  it("throws 401 instead of crashing if there is no user on the request", () => {
    const next: NextFunction = jest.fn();

    expect(() => requireAdmin({} as Request, {} as Response, next)).toThrow(UnauthorizedError);
    expect(next).not.toHaveBeenCalled();
  });
});