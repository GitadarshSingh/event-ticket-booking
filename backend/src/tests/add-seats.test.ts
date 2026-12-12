import request from "supertest";
import { createApp } from "../app";
import { prisma } from "../db/prisma";
import { createUserWithToken } from "../test-utils/auth";

const app = createApp();
const INITIAL_SEATS = 100;

let adminAuth: string;
let userAuth: string;
let eventId: string;

beforeEach(async () => {
  adminAuth = (await createUserWithToken("ADMIN")).authHeader;
  userAuth = (await createUserWithToken("USER")).authHeader;

  const event = await prisma.event.create({
    data: {
      eventCode: "CON-2030-001",
      name: "Arijit Singh Live",
      venue: "JLN Stadium, Delhi",
      category: "concert",
      dateTime: new Date("2030-03-15T19:00:00Z"),
      ticketPrice: 1500,
      seatsAvailable: INITIAL_SEATS,
    },
  });
  eventId = event.id;
});

const addSeats = (body: object, auth = adminAuth, id = eventId) =>
  request(app).post(`/api/events/${id}/add-seats`).set("Authorization", auth).send(body);

async function seatsInDb(): Promise<number> {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  return event.seatsAvailable;
}

describe("POST /api/events/:id/add-seats", () => {
  it("lets an admin add seats, and the total increases", async () => {
    const res = await addSeats({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(INITIAL_SEATS + 50);
    expect(await seatsInDb()).toBe(INITIAL_SEATS + 50);
  });

  it("changes only the seats, nothing else about the event", async () => {
    const res = await addSeats({ seats: 10 });

    expect(res.body.event).toMatchObject({
      eventCode: "CON-2030-001",
      name: "Arijit Singh Live",
      venue: "JLN Stadium, Delhi",
      category: "concert",
      ticketPrice: 1500,
    });
  });

  it("accepts the smallest valid amount, 1 seat", async () => {
    const res = await addSeats({ seats: 1 });

    expect(res.status).toBe(200);
    expect(await seatsInDb()).toBe(INITIAL_SEATS + 1);
  });

  it("can add seats to a sold-out event", async () => {
    await prisma.event.update({ where: { id: eventId }, data: { seatsAvailable: 0 } });

    const res = await addSeats({ seats: 25 });

    expect(res.status).toBe(200);
    expect(await seatsInDb()).toBe(25);
  });

  it("adds up across several calls", async () => {
    await addSeats({ seats: 10 });
    await addSeats({ seats: 20 });

    expect(await seatsInDb()).toBe(INITIAL_SEATS + 30);
  });

  it("returns 403 for a normal user and leaves seats unchanged", async () => {
    const res = await addSeats({ seats: 50 }, userAuth);

    expect(res.status).toBe(403);
    expect(await seatsInDb()).toBe(INITIAL_SEATS);
  });

  it("returns 401 without a token", async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).send({ seats: 50 });

    expect(res.status).toBe(401);
    expect(await seatsInDb()).toBe(INITIAL_SEATS);
  });

  it.each([
    ["seats is 0", { seats: 0 }],
    ["seats is negative", { seats: -5 }],
    ["seats is a decimal", { seats: 2.5 }],
    ["seats is a string", { seats: "50" }],
    ["seats is null", { seats: null }],
    ["seats is a boolean", { seats: true }],
    ["seats is missing", {}],
  ])("returns 400 when %s, and seats stay unchanged", async (_label, body) => {
    const res = await addSeats(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(await seatsInDb()).toBe(INITIAL_SEATS);
  });

  it("returns 404 for an event that does not exist", async () => {
    const res = await addSeats({ seats: 10 }, adminAuth, "does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Event not found");
  });
});
