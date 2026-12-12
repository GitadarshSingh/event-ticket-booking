import { buildSeedEvents, SEED_USERS } from "../seed/seed-data";

const NOW = new Date("2030-06-01T12:00:00.000Z");

describe("seed data", () => {
  const events = buildSeedEvents(NOW);

  it("has 12 events with unique codes", () => {
    expect(events).toHaveLength(12);
    expect(new Set(events.map((e) => e.eventCode)).size).toBe(12);
  });

  it("covers all four categories", () => {
    expect(new Set(events.map((e) => e.category))).toEqual(
      new Set(["concert", "conference", "sports", "theatre"]),
    );
  });

  it("has exactly one past event and exactly one sold-out upcoming event", () => {
    const upcoming = events.filter((e) => e.dateTime > NOW);

    expect(events.filter((e) => e.dateTime <= NOW)).toHaveLength(1);
    expect(upcoming).toHaveLength(11);
    expect(upcoming.filter((e) => e.seatsAvailable === 0)).toHaveLength(1);
  });

  it("has non-negative prices and whole-number seat counts", () => {
    for (const event of events) {
      expect(event.ticketPrice).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(event.seatsAvailable)).toBe(true);
      expect(event.seatsAvailable).toBeGreaterThanOrEqual(0);
    }
  });

  it("has one admin and one normal user, with passwords of at least 8 characters", () => {
    expect(SEED_USERS.filter((u) => u.role === "ADMIN")).toHaveLength(1);
    expect(SEED_USERS.filter((u) => u.role === "USER")).toHaveLength(1);
    for (const user of SEED_USERS) {
      expect(user.password.length).toBeGreaterThanOrEqual(8);
    }
  });
});