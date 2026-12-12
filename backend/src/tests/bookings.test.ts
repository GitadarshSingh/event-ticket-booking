import request from "supertest";
import type { Prisma } from "@prisma/client";
import { createApp } from "../app";
import { prisma } from "../db/prisma";
import { createUserWithToken } from "../test-utils/auth";

// A fixed "now", so these tests never depend on the real date.
const NOW = new Date("2030-06-01T12:00:00.000Z");
const app = createApp({ clock: { now: () => NOW } });

const PRICE = 1500;

let ownerId: string;
let ownerAuth: string;
let otherId: string;
let otherAuth: string;

beforeEach(async () => {
  const owner = await createUserWithToken("USER");
  ownerId = owner.user.id;
  ownerAuth = owner.authHeader;

  const other = await createUserWithToken("USER");
  otherId = other.user.id;
  otherAuth = other.authHeader;
});

let eventCounter = 0;

/** An upcoming event with 8 seats left (as if 10 seats existed and 2 are booked). */
function createEvent(overrides: Partial<Prisma.EventCreateInput> = {}) {
  eventCounter += 1;
  return prisma.event.create({
    data: {
      eventCode: `EVT-${eventCounter}`,
      name: `Event ${eventCounter}`,
      venue: "Delhi Arena",
      category: "concert",
      dateTime: new Date("2030-07-01T18:00:00Z"),
      ticketPrice: PRICE,
      seatsAvailable: 8,
      ...overrides,
    },
  });
}

/** A booking of 2 tickets, saved directly in the database. */
function createBooking(
  userId: string,
  eventId: string,
  overrides: Partial<Prisma.BookingUncheckedCreateInput> = {},
) {
  return prisma.booking.create({
    data: { userId, eventId, tickets: 2, totalPrice: 2 * PRICE, ...overrides },
  });
}

const cancel = (bookingId: string, auth = ownerAuth) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization", auth);

async function seatsOf(eventId: string): Promise<number> {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  return event.seatsAvailable;
}

async function statusOf(bookingId: string): Promise<string> {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
  return booking.status;
}

describe("GET /api/bookings/me", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/bookings/me");

    expect(res.status).toBe(401);
  });

  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const rockNight = await createEvent({ name: "Rock Night" });
    const cricketCup = await createEvent({ name: "Cricket Cup", category: "sports" });
    const oldest = await createBooking(ownerId, rockNight.id, {
      bookedAt: new Date("2030-05-01T10:00:00Z"),
    });
    const middle = await createBooking(ownerId, rockNight.id, {
      bookedAt: new Date("2030-05-02T10:00:00Z"),
      status: "CANCELLED",
    });
    const newest = await createBooking(ownerId, cricketCup.id, {
      bookedAt: new Date("2030-05-03T10:00:00Z"),
      tickets: 1,
      totalPrice: PRICE,
    });
    await createBooking(otherId, rockNight.id, { bookedAt: new Date("2030-05-04T10:00:00Z") });

    const res = await request(app).get("/api/bookings/me").set("Authorization", ownerAuth);

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b: { id: string }) => b.id)).toEqual([
      newest.id,
      middle.id,
      oldest.id,
    ]);
    expect(res.body.bookings[0]).toMatchObject({
      tickets: 1,
      totalPrice: PRICE,
      status: "CONFIRMED",
      event: {
        id: cricketCup.id,
        name: "Cricket Cup",
        venue: "Delhi Arena",
        category: "sports",
        ticketPrice: PRICE,
      },
    });
    expect(res.body.bookings[1].status).toBe("CANCELLED");
  });

  it("never shows another user's bookings", async () => {
    const event = await createEvent();
    await createBooking(otherId, event.id);

    const res = await request(app).get("/api/bookings/me").set("Authorization", ownerAuth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ bookings: [] });
  });

  it("returns an empty list for a user with no bookings", async () => {
    const res = await request(app).get("/api/bookings/me").set("Authorization", ownerAuth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ bookings: [] });
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  it("lets the owner cancel a confirmed booking: status CANCELLED and seats returned", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({ id: booking.id, status: "CANCELLED" });
    expect(await statusOf(booking.id)).toBe("CANCELLED");
    expect(await seatsOf(event.id)).toBe(8 + 2);
  });

  it("returns 401 without a token, and changes nothing", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id);

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`);

    expect(res.status).toBe(401);
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsOf(event.id)).toBe(8);
  });

  it("returns 403 when another user tries to cancel, and changes nothing", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id);

    const res = await cancel(booking.id, otherAuth);

    expect(res.status).toBe(403);
    expect(res.body.error).toBe("You can only cancel your own bookings");
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsOf(event.id)).toBe(8);
  });

  it("returns 403 (not 409) when another user targets an already cancelled booking", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id, { status: "CANCELLED" });

    const res = await cancel(booking.id, otherAuth);

    expect(res.status).toBe(403);
  });

  it("returns 404 when the booking does not exist", async () => {
    const res = await cancel("does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Booking not found");
  });

  it.each([
    ["already finished", "2030-05-01T18:00:00.000Z"],
    ["starting exactly now", NOW.toISOString()],
  ])("rejects cancelling when the event is %s, and changes nothing", async (_label, dateTime) => {
    const event = await createEvent({ dateTime: new Date(dateTime) });
    const booking = await createBooking(ownerId, event.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Event has already started");
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsOf(event.id)).toBe(8);
  });

  it("rejects cancelling twice, and returns the seats only once", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id);

    const first = await cancel(booking.id);
    const second = await cancel(booking.id);

    expect(first.status).toBe(200);
    expect(second.status).toBe(409);
    expect(second.body.error).toBe("Booking is already cancelled");
    expect(await seatsOf(event.id)).toBe(8 + 2);
  });

  it("returns the seats only once when two cancel requests arrive at the same time", async () => {
    const event = await createEvent();
    const booking = await createBooking(ownerId, event.id);

    const results = await Promise.all([cancel(booking.id), cancel(booking.id)]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seatsOf(event.id)).toBe(8 + 2);
  });

  it("lets cancelled seats be booked again (book, cancel, book everything)", async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", ownerAuth)
      .send({ tickets: 2 });
    expect(booked.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(8);

    const cancelled = await cancel(booked.body.booking.id);
    expect(cancelled.status).toBe(200);
    expect(await seatsOf(event.id)).toBe(10);

    const bookedAgain = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", otherAuth)
      .send({ tickets: 10 });
    expect(bookedAgain.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });
});