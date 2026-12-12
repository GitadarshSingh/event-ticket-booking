import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../errors/app-errors";

describe("error classes", () => {
  it.each([
    ["ValidationError", new ValidationError("Bad input"), 400, "Bad input"],
    ["UnauthorizedError", new UnauthorizedError(), 401, "Unauthorized"],
    ["ForbiddenError", new ForbiddenError(), 403, "Forbidden"],
    ["NotFoundError", new NotFoundError(), 404, "Not found"],
    ["ConflictError", new ConflictError("Already exists"), 409, "Already exists"],
  ])("%s has the right name, status and message", (name, error, status, message) => {
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe(name);
    expect(error.statusCode).toBe(status);
    expect(error.message).toBe(message);
  });
});