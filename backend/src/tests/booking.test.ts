import request from "supertest";
import { createApp } from "../app";
import { prisma } from "../db/prisma";
import { createUserWithToken } from "../test-utils/auth";

// A fixed "now", so these tests never depend on the real date.
const NOW = new Date("2030-06-01T12:00:00.000Z");
const app = createApp({ clock: { now: () => NOW } });

const INITIAL_SEATS = 10;
const PRICE = 1500;

let userId: string;
let userAuth: string;
let eventId: string;

beforeEach(async () => {
  const { user, authHeader } = await createUserWithToken("USER");
  userId = user.id;
  userAuth = authHeader;

  const event = await prisma.event.create({
    data: {
      eventCode: "CON-2030-001",
      name: "Arijit Singh Live",
      venue: "JLN Stadium, Delhi",
      category: "concert",
      dateTime: new Date("2030-07-01T18:00:00Z"),
      ticketPrice: PRICE,
      seatsAvailable: INITIAL_SEATS,
    },
  });
  eventId = event.id;
});

const book = (body: object, auth = userAuth, id = eventId) =>
  request(app).post(`/api/events/${id}/book`).set("Authorization", auth).send(body);

async function seatsInDb(): Promise<number> {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  return event.seatsAvailable;
}

describe("POST /api/events/:id/book", () => {
  describe("successful booking", () => {
    it("returns 201 and decreases the seats by the ticket count", async () => {
      const res = await book({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        userId,
        eventId,
        tickets: 2,
        totalPrice: 2 * PRICE,
        status: "CONFIRMED",
      });
      expect(await seatsInDb()).toBe(INITIAL_SEATS - 2);
    });

    it("stores user, event, tickets, total price, booking time and status", async () => {
      await book({ tickets: 3 });

      const saved = await prisma.booking.findFirstOrThrow();
      expect(saved).toMatchObject({
        userId,
        eventId,
        tickets: 3,
        totalPrice: 3 * PRICE,
        status: "CONFIRMED",
      });
      expect(saved.bookedAt.toISOString()).toBe(NOW.toISOString());
    });

    it("rounds the total price to 2 decimals", async () => {
      await prisma.event.update({ where: { id: eventId }, data: { ticketPrice: 99.99 } });

      const res = await book({ tickets: 3 });

      expect(res.body.booking.totalPrice).toBe(299.97);
    });

    it("keeps reducing seats across several bookings", async () => {
      await book({ tickets: 3 });
      await book({ tickets: 4 });

      expect(await seatsInDb()).toBe(INITIAL_SEATS - 7);
      expect(await prisma.booking.count()).toBe(2);
    });

    it("lets a user book exactly the remaining seats, and the event becomes sold out", async () => {
      const res = await book({ tickets: INITIAL_SEATS });

      expect(res.status).toBe(201);
      expect(await seatsInDb()).toBe(0);

      const oneMore = await book({ tickets: 1 });
      expect(oneMore.status).toBe(400);
      expect(oneMore.body.error).toBe("Not enough seats available: 0 left, 1 requested");
    });
  });

  describe("price at booking time", () => {
    it("does not change an old booking's totalPrice when the event price changes later", async () => {
      await book({ tickets: 2 });

      await prisma.event.update({ where: { id: eventId }, data: { ticketPrice: 2000 } });

      const oldBooking = await prisma.booking.findFirstOrThrow();
      expect(oldBooking.totalPrice).toBe(2 * PRICE);
    });

    it("charges the new price for bookings made after the price change", async () => {
      await prisma.event.update({ where: { id: eventId }, data: { ticketPrice: 2000 } });

      const res = await book({ tickets: 1 });

      expect(res.body.booking.totalPrice).toBe(2000);
    });
  });

  describe("invalid tickets", () => {
    it.each([
      ["tickets is missing", {}],
      ["tickets is 0", { tickets: 0 }],
      ["tickets is negative", { tickets: -1 }],
      ["tickets is a decimal", { tickets: 2.5 }],
      ["tickets is a string", { tickets: "2" }],
      ["tickets is null", { tickets: null }],
      ["tickets is a boolean", { tickets: true }],
    ])("returns 400 when %s, and nothing changes", async (_label, body) => {
      const res = await book(body);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual(expect.any(String));
      expect(await seatsInDb()).toBe(INITIAL_SEATS);
      expect(await prisma.booking.count()).toBe(0);
    });

    it("returns 400 with a clear message when tickets exceed the seats available", async () => {
      const res = await book({ tickets: INITIAL_SEATS + 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Not enough seats available: 10 left, 11 requested");
      expect(await seatsInDb()).toBe(INITIAL_SEATS);
      expect(await prisma.booking.count()).toBe(0);
    });
  });

  describe("event rules", () => {
    it.each([
      ["already finished", "2030-05-01T18:00:00.000Z"],
      ["starting exactly now", NOW.toISOString()],
    ])("rejects a past event (%s) and changes nothing", async (_label, dateTime) => {
      await prisma.event.update({ where: { id: eventId }, data: { dateTime: new Date(dateTime) } });

      const res = await book({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Event has already started");
      expect(await seatsInDb()).toBe(INITIAL_SEATS);
      expect(await prisma.booking.count()).toBe(0);
    });

    it("returns 404 for an event that does not exist", async () => {
      const res = await book({ tickets: 1 }, userAuth, "does-not-exist");

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Event not found");
    });

    it("returns 401 without a token, and changes nothing", async () => {
      const res = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });

      expect(res.status).toBe(401);
      expect(await seatsInDb()).toBe(INITIAL_SEATS);
      expect(await prisma.booking.count()).toBe(0);
    });
  });

  describe("concurrency (never oversell)", () => {
    it("lets only one of two users win when both want the last seats", async () => {
      await prisma.event.update({ where: { id: eventId }, data: { seatsAvailable: 3 } });
      const second = await createUserWithToken("USER");

      const results = await Promise.all([
        book({ tickets: 2 }),
        book({ tickets: 2 }, second.authHeader),
      ]);

      expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
      expect(await seatsInDb()).toBe(1);
      expect(await prisma.booking.count()).toBe(1);
    });

    it("sells exactly the seats that exist when many users book at the same time", async () => {
      await prisma.event.update({ where: { id: eventId }, data: { seatsAvailable: 5 } });
      const buyers = await Promise.all(
        Array.from({ length: 8 }, () => createUserWithToken("USER")),
      );

      const results = await Promise.all(buyers.map((b) => book({ tickets: 1 }, b.authHeader)));

      const statuses = results.map((r) => r.status);
      expect(statuses.filter((s) => s === 201)).toHaveLength(5);
      expect(statuses.filter((s) => s === 400)).toHaveLength(3);
      expect(await seatsInDb()).toBe(0);
      expect(await prisma.booking.count()).toBe(5);
    });
  });
});