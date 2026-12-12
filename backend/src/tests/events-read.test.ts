import request from "supertest";
import type { Prisma } from "@prisma/client";
import { createApp } from "../app";
import { prisma } from "../db/prisma";
import { createUserWithToken } from "../test-utils/auth";

// A fixed "now", so these tests never depend on the real date.
const NOW = new Date("2030-06-01T12:00:00.000Z");
const app = createApp({ clock: { now: () => NOW } });

const seedRows: Prisma.EventCreateInput[] = [
  { eventCode: "OLD-1", name: "Old Show", venue: "Old Hall", category: "theatre", dateTime: new Date("2030-05-01T18:00:00Z"), ticketPrice: 100, seatsAvailable: 50 },
  { eventCode: "NOW-1", name: "Starting Now", venue: "Main Hall", category: "concert", dateTime: NOW, ticketPrice: 100, seatsAvailable: 50 },
  { eventCode: "CON-1", name: "Rock Night", venue: "Delhi Arena", category: "concert", dateTime: new Date("2030-06-10T18:00:00Z"), ticketPrice: 500, seatsAvailable: 100 },
  { eventCode: "SPT-1", name: "Cricket Cup", venue: "Feroz Shah Kotla", category: "sports", dateTime: new Date("2030-06-20T14:00:00Z"), ticketPrice: 800, seatsAvailable: 100 },
  { eventCode: "CNF-1", name: "Tech Summit", venue: "Noida Expo Centre", category: "conference", dateTime: new Date("2030-07-05T09:00:00Z"), ticketPrice: 2000, seatsAvailable: 100 },
  { eventCode: "THR-1", name: "Hamlet Play", venue: "Siri Fort Auditorium", category: "theatre", dateTime: new Date("2030-08-01T19:00:00Z"), ticketPrice: 300, seatsAvailable: 100 },
];

const ALL_UPCOMING = ["Rock Night", "Cricket Cup", "Tech Summit", "Hamlet Play"];

let userAuth: string;

beforeEach(async () => {
  userAuth = (await createUserWithToken("USER")).authHeader;
  for (const data of seedRows) {
    await prisma.event.create({ data });
  }
});

const names = (res: request.Response): string[] =>
  res.body.events.map((event: { name: string }) => event.name);

const search = (query: string) =>
  request(app).get(`/api/events/search?${query}`).set("Authorization", userAuth);

describe("GET /api/events", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/events");

    expect(res.status).toBe(401);
  });

  it("returns only upcoming events, soonest first (past and 'exactly now' are excluded)", async () => {
    const res = await request(app).get("/api/events").set("Authorization", userAuth);

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(ALL_UPCOMING);
    expect(res.body.events[0]).toMatchObject({
      eventCode: "CON-1",
      venue: "Delhi Arena",
      category: "concert",
      ticketPrice: 500,
      seatsAvailable: 100,
    });
  });

  it("returns an empty list when nothing is upcoming", async () => {
    await prisma.event.deleteMany();

    const res = await request(app).get("/api/events").set("Authorization", userAuth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ events: [] });
  });
});

describe("GET /api/events/search", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/events/search");

    expect(res.status).toBe(401);
  });

  it("returns all upcoming events, soonest first, when no filters are given", async () => {
    const res = await search("");

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(ALL_UPCOMING);
  });

  it.each([
    ["rock", "Rock Night"],
    ["SUMMIT", "Tech Summit"],
    ["ric", "Cricket Cup"],
  ])("finds events by partial, case-insensitive name '%s'", async (term, expected) => {
    const res = await search(`name=${term}`);

    expect(names(res)).toEqual([expected]);
  });

  it.each([
    ["noida", "Tech Summit"],
    ["ARENA", "Rock Night"],
  ])("finds events by partial, case-insensitive venue '%s'", async (term, expected) => {
    const res = await search(`venue=${term}`);

    expect(names(res)).toEqual([expected]);
  });

  it.each([
    ["concert", "Rock Night"],
    ["conference", "Tech Summit"],
    ["sports", "Cricket Cup"],
    ["theatre", "Hamlet Play"],
  ])("filters by category %s", async (category, expected) => {
    const res = await search(`category=${category}`);

    expect(names(res)).toEqual([expected]);
  });

  it("filters by date range, including both ends", async () => {
    const res = await search("dateFrom=2030-06-15T00:00:00Z&dateTo=2030-07-05T09:00:00Z");

    expect(names(res)).toEqual(["Cricket Cup", "Tech Summit"]);
  });

  it("treats a date-only dateTo as the whole day", async () => {
    const res = await search("dateTo=2030-06-10");

    expect(names(res)).toEqual(["Rock Night"]);
  });

  it("treats a date-only dateFrom as the start of that day", async () => {
    const res = await search("dateFrom=2030-06-20");

    expect(names(res)).toEqual(["Cricket Cup", "Tech Summit", "Hamlet Play"]);
  });

  it("filters by price range, including both ends", async () => {
    const res = await search("minPrice=500&maxPrice=800");

    expect(names(res)).toEqual(["Rock Night", "Cricket Cup"]);
  });

  it("accepts minPrice equal to maxPrice", async () => {
    const res = await search("minPrice=500&maxPrice=500");

    expect(names(res)).toEqual(["Rock Night"]);
  });

  it.each([
    ["category and maxPrice", "category=concert&maxPrice=600", ["Rock Night"]],
    ["name, venue and price range", "name=t&venue=noida&minPrice=1000&maxPrice=2500", ["Tech Summit"]],
    ["date range and category", "dateFrom=2030-06-01&dateTo=2030-06-30&category=sports", ["Cricket Cup"]],
    ["filters that match nothing together", "category=sports&maxPrice=100", []],
  ])("combines filters: %s", async (_label, query, expected) => {
    const res = await search(query);

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(expected);
  });

  it("returns 200 with an empty list when nothing matches", async () => {
    const res = await search("name=does-not-exist");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ events: [] });
  });

  it("includes past events only when includePast=true", async () => {
    const res = await search("includePast=true");

    expect(names(res)).toEqual([
      "Old Show",
      "Starting Now",
      "Rock Night",
      "Cricket Cup",
      "Tech Summit",
      "Hamlet Play",
    ]);
  });

  it("ignores blank query parameters", async () => {
    const res = await search("name=&venue=&category=&minPrice=&dateFrom=");

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(ALL_UPCOMING);
  });

  it.each([
    ["minPrice is greater than maxPrice", "minPrice=1000&maxPrice=100"],
    ["dateFrom is after dateTo", "dateFrom=2030-07-01&dateTo=2030-06-01"],
    ["dateFrom is not a date", "dateFrom=next-friday"],
    ["dateTo is not a real date", "dateTo=2030-13-45"],
    ["category is unknown", "category=opera"],
    ["minPrice is not a number", "minPrice=cheap"],
    ["maxPrice is negative", "maxPrice=-5"],
    ["includePast is not true or false", "includePast=maybe"],
  ])("returns 400 when %s", async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});