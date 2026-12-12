import { z, type ZodType } from "zod";
import { ValidationError } from "../errors/app-errors";
import { parseBody, withoutBlankValues } from "../validation/parse-body";

const schema = z.object({
  name: z.string({ error: "name is required" }).min(1, "name is required"),
  age: z.number({ error: "age must be a number" }),
});

describe("parseBody", () => {
  it("returns the cleaned data when the input is valid", () => {
    expect(parseBody(schema, { name: "Asha", age: 30 })).toEqual({ name: "Asha", age: 30 });
  });

  it("throws a ValidationError carrying the first problem's message", () => {
    expect(() => parseBody(schema, { name: "", age: 30 })).toThrow(ValidationError);
    expect(() => parseBody(schema, { name: "", age: 30 })).toThrow("name is required");
  });

  it("falls back to a generic message if the schema reports no issues", () => {
    const strangeSchema = {
      safeParse: () => ({ success: false, error: { issues: [] } }),
    } as unknown as ZodType<unknown>;

    expect(() => parseBody(strangeSchema, {})).toThrow("Invalid request");
  });
});

describe("withoutBlankValues", () => {
  it("drops empty strings but keeps every other value, including 0 and false", () => {
    const query = { name: "", venue: "Delhi", minPrice: 0, includePast: false };

    expect(withoutBlankValues(query)).toEqual({ venue: "Delhi", minPrice: 0, includePast: false });
  });
});