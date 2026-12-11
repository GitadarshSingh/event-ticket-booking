import request from "supertest";
import { createApp } from "../app";
import { prisma } from "../db/prisma";
import { createUserWithToken } from "../test-utils/auth";

const app = createApp();

const validEvent = {
  eventCode: "CON-2030-001",
  name: "Arijit Singh Live",
  venue: "JLN Stadium, Delhi",
  category: "concert",
  dateTime: "2030-03-15T19:00:00.000Z",
  ticketPrice: 1500,
  seatsAvailable: 200,
};

let adminAuth: string;
let userAuth: string;

beforeEach(async () => {
  adminAuth = (await createUserWithToken("ADMIN")).authHeader;
  userAuth = (await createUserWithToken("USER")).authHeader;
});

/** Creates an event through the API as admin and returns the response. */
function createEvent(overrides: Record<string, unknown> = {}) {
  return request(app)
    .post("/api/events")
    .set("Authorization", adminAuth)
    .send({ ...validEvent, ...overrides });
}

describe("POST /api/events", () => {
  it("lets an admin create an event (201)", async () => {
    const res = await createEvent();

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject(validEvent);
    expect(res.body.event.id).toEqual(expect.any(String));
    expect(await prisma.event.count()).toBe(1);
  });

  it("returns 403 for a normal user and creates nothing", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", userAuth)
      .send(validEvent);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });

  it("returns 401 without a token", async () => {
    const res = await request(app).post("/api/events").send(validEvent);

    expect(res.status).toBe(401);
  });

  it.each(Object.keys(validEvent))("returns 400 when %s is missing", async (field) => {
    const body: Record<string, unknown> = { ...validEvent };
    delete body[field];

    const res = await request(app).post("/api/events").set("Authorization", adminAuth).send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(await prisma.event.count()).toBe(0);
  });

  it.each([
    ["category is not one of the four", { category: "opera" }],
    ["ticketPrice is negative", { ticketPrice: -1 }],
    ["ticketPrice is not a number", { ticketPrice: "free" }],
    ["seatsAvailable is negative", { seatsAvailable: -5 }],
    ["seatsAvailable is a decimal", { seatsAvailable: 10.5 }],
    ["seatsAvailable is a string", { seatsAvailable: "100" }],
    ["dateTime is not a valid date", { dateTime: "next friday" }],
    ["name is blank", { name: "   " }],
    ["eventCode is blank", { eventCode: "" }],
  ])("returns 400 when %s", async (_label, overrides) => {
    const res = await createEvent(overrides);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(await prisma.event.count()).toBe(0);
  });

  it.each(["concert", "conference", "sports", "theatre"])(
    "accepts the category %s",
    async (category) => {
      const res = await createEvent({ category });

      expect(res.status).toBe(201);
      expect(res.body.event.category).toBe(category);
    },
  );

  it("accepts a free event with zero seats (boundary values)", async () => {
    const res = await createEvent({ ticketPrice: 0, seatsAvailable: 0 });

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({ ticketPrice: 0, seatsAvailable: 0 });
  });

  it("returns 409 with a clear message for a duplicate eventCode", async () => {
    await createEvent();

    const res = await createEvent({ name: "Another show" });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code "CON-2030-001" already exists');
    expect(await prisma.event.count()).toBe(1);
  });
});

describe("PUT /api/events/:id", () => {
  it("lets an admin update some fields of an event", async () => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set("Authorization", adminAuth)
      .send({ name: "Arijit Singh Live - Extra Show", ticketPrice: 1800 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({
      ...validEvent,
      name: "Arijit Singh Live - Extra Show",
      ticketPrice: 1800,
    });
  });

  it("allows updating an event with its own eventCode", async () => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set("Authorization", adminAuth)
      .send({ eventCode: validEvent.eventCode, venue: "Siri Fort, Delhi" });

    expect(res.status).toBe(200);
    expect(res.body.event.venue).toBe("Siri Fort, Delhi");
  });

  it("returns 409 when using another event's eventCode, and changes nothing", async () => {
    await createEvent();
    const second = await createEvent({ eventCode: "SPT-2030-002", name: "Cricket Final" });

    const res = await request(app)
      .put(`/api/events/${second.body.event.id}`)
      .set("Authorization", adminAuth)
      .send({ eventCode: "CON-2030-001" });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code "CON-2030-001" already exists');
    const unchanged = await prisma.event.findUnique({ where: { id: second.body.event.id } });
    expect(unchanged?.eventCode).toBe("SPT-2030-002");
  });

  it("returns 404 for an event that does not exist", async () => {
    const res = await request(app)
      .put("/api/events/does-not-exist")
      .set("Authorization", adminAuth)
      .send({ name: "Whatever" });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Event not found");
  });

  it.each([
    ["category is invalid", { category: "opera" }],
    ["ticketPrice is negative", { ticketPrice: -10 }],
    ["seatsAvailable is a decimal", { seatsAvailable: 1.5 }],
    ["the body is empty", {}],
  ])("returns 400 when %s", async (_label, body) => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set("Authorization", adminAuth)
      .send(body);

    expect(res.status).toBe(400);
  });

  it("returns 403 for a normal user", async () => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set("Authorization", userAuth)
      .send({ name: "Hacked" });

    expect(res.status).toBe(403);
  });

  it("returns 401 without a token", async () => {
    const res = await request(app).put("/api/events/any-id").send({ name: "Hacked" });

    expect(res.status).toBe(401);
  });
});

describe("DELETE /api/events/:id", () => {
  it("lets an admin delete an event (204)", async () => {
    const created = await createEvent();

    const res = await request(app)
      .delete(`/api/events/${created.body.event.id}`)
      .set("Authorization", adminAuth);

    expect(res.status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: created.body.event.id } })).toBeNull();
  });

  it("returns 404 for an event that does not exist", async () => {
    const res = await request(app)
      .delete("/api/events/does-not-exist")
      .set("Authorization", adminAuth);

    expect(res.status).toBe(404);
  });

  it("returns 403 for a normal user and keeps the event", async () => {
    const created = await createEvent();

    const res = await request(app)
      .delete(`/api/events/${created.body.event.id}`)
      .set("Authorization", userAuth);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });

  it("returns 401 without a token", async () => {
    const res = await request(app).delete("/api/events/any-id");

    expect(res.status).toBe(401);
  });
});