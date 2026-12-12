import { getJwtSecret } from "../config/env";

describe("getJwtSecret", () => {
  const original = process.env.JWT_SECRET;

  afterEach(() => {
    // Put the real value back so other tests are not affected
    if (original === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = original;
    }
  });

  it("returns the secret from the environment", () => {
    process.env.JWT_SECRET = "my-test-secret";

    expect(getJwtSecret()).toBe("my-test-secret");
  });

  it("throws a clear error when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;

    expect(() => getJwtSecret()).toThrow("JWT_SECRET is not set");
  });
});