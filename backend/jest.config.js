/** Jest config: run TypeScript tests found inside src/ */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.ts"],

  // Runs before every test file: cleans the database before each test
  setupFilesAfterEnv: ["<rootDir>/src/test-utils/setup.ts"],

  // Measure coverage only for real app code (not tests, helpers or startup scripts)
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/**/*.test.ts",
    "!src/test-utils/**",
    "!src/server.ts",
    "!src/seed/seed.ts",
  ],
};