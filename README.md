# Event Ticket Booking System

A full-stack TDD kata: Node.js + TypeScript + Express + Prisma backend, React + Tailwind frontend.

More details coming soon.


## API Endpoints

Base URL: `http://localhost:3000`. Every endpoint except health, register and login needs the header `Authorization: Bearer <token>`. Errors always look like `{ "error": "message" }`.

| Method | Path | Who | Request | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/health` | Public (liveness check) | – | 200 `{ status: "ok" }` | – |
| POST | `/api/auth/register` | Public | `{ name, email, password }` (password min 8) | 201 `{ user }` | 400, 409 |
| POST | `/api/auth/login` | Public | `{ email, password }` | 200 `{ token, user }` | 400, 401 |
| GET | `/api/events` | Logged in | – | 200 `{ events }` (upcoming, soonest first) | 401 |
| GET | `/api/events/search` | Logged in | query: `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`, `includePast` | 200 `{ events }` | 400, 401 |
| POST | `/api/events` | Admin | `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }` | 201 `{ event }` | 400, 401, 403, 409 |
| PUT | `/api/events/:id` | Admin | any of the event fields (at least one) | 200 `{ event }` | 400, 401, 403, 404, 409 |
| DELETE | `/api/events/:id` | Admin | – | 204 | 401, 403, 404 |
| POST | `/api/events/:id/add-seats` | Admin | `{ seats }` (whole number >= 1) | 200 `{ event }` | 400, 401, 403, 404 |
| POST | `/api/events/:id/book` | Logged in | `{ tickets }` (whole number >= 1) | 201 `{ booking }` | 400, 401, 404 |
| GET | `/api/bookings/me` | Logged in | – | 200 `{ bookings }` (newest first, with event) | 401 |
| POST | `/api/bookings/:id/cancel` | Booking owner | – | 200 `{ booking }` | 400, 401, 403, 404, 409 |

**Status codes:** 400 invalid input or business rule (not enough seats, event started) · 401 missing/invalid/expired token or wrong login · 403 not allowed (not admin, not your booking) · 404 not found · 409 conflict (duplicate email or event code, already cancelled).

**Categories:** `concert`, `conference`, `sports`, `theatre`. **Booking status:** `CONFIRMED`, `CANCELLED`.

**Demo data:** `npm run seed` (in `/backend`) creates `admin@example.com / Admin@1234`, `user@example.com / User@1234` and 12 events.


  auth.schemas.ts              |     100 |      100 |     100 |     100 |   
  booking.schemas.ts           |     100 |      100 |     100 |     100 |   
  event-search.schemas.ts      |     100 |      100 |     100 |     100 |   
  event.schemas.ts             |     100 |      100 |     100 |     100 |   
  parse-body.ts                |     100 |      100 |     100 |     100 |   
-------------------------------|---------|----------|---------|---------|-------------------

Test Suites: 22 passed, 22 total
Tests:       188 passed, 188 total
Snapshots:   0 total
Time:        26.528 s, estimated 27 s
Ran all test suites.