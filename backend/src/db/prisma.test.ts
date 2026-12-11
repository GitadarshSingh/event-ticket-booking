import { prisma } from "./prisma";

describe("test database", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("uses the separate test database file", () => {
    expect(process.env.DATABASE_URL).toContain("test.db");
  });

  it("can connect and run a query", async () => {
    const result = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 as ok`;
    expect(Number(result[0].ok)).toBe(1);
  });
});