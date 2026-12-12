# Event Ticket Booking System

A full-stack TDD kata: users browse events and book tickets, admins manage events.

- **Backend:** Node.js, TypeScript, Express, Prisma (SQLite), JWT, Zod
- **Frontend:** React + Tailwind (coming soon)
- **Tests:** Jest + Supertest, built test-first (RED, GREEN, REFACTOR)

## Features

- Register and log in with JWT authentication (token valid for 1 hour)
- Two roles: **USER** and **ADMIN**
- Admins create, update and delete events and add extra seats
- Users list upcoming events, search with filters, book tickets and cancel their own bookings
- Seats are updated inside one database transaction, so two people can never book the same last seat

## Business rules

- Event codes are unique.
- An event that has already started cannot be booked or cancelled.
- A booking needs enough seats left.
- Only the owner can cancel a booking, and only once.
- Cancelling a booking returns the seats to the event.

## Project structure

```text
event-ticket-booking/
├── backend/     Express API, Prisma schema, tests, seed script
├── frontend/    React + Tailwind app (coming soon)
├── prompts/     Exported AI chat conversations used while building
└── README.md
```

The backend is layered: **routes → controllers → services → repositories**.

- Routes map URLs to controllers.
- Controllers read the request and send the response.
- Services hold the business rules.
- Repositories talk to the database (Prisma).
- Custom error classes are turned into JSON responses by one error middleware.

## Getting started

Requirements: Node.js and npm.

```bash
cd backend
npm install
```

Create your environment files from the example (`backend/.env.example`):

```bash
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`. Then set `JWT_SECRET` in `.env` to any long random string. Never commit `.env`.

Create the database tables, load the demo data and start the server:

```bash
npx prisma db push
npm run seed
npm run dev
```

The API runs on `http://localhost:3000`.

## Scripts (run inside `/backend`)

| Command | What it does |
|---|---|
| `npm run dev` | Start the API with auto-reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm run seed` | Create demo users and 12 demo events |
| `npm test` | Reset the test database and run all tests |
| `npm run test:coverage` | Run tests and print the coverage table |
| `npm run test:report` | Save the full test and coverage output to `test-report.txt` |

## Demo data

`npm run seed` creates two users and 12 events (all four categories, one sold out, one already in the past). Running it again resets them.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@1234` |
| User | `user@example.com` | `User@1234` |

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

## Tests

The project was built with strict TDD: every feature starts with a failing test (RED), then the smallest code to pass it (GREEN), then a cleanup (REFACTOR), with one commit per step.

```text
Test Suites: 22 passed, 22 total
Tests:       189 passed, 189 total
Coverage:    100% statements, branches, functions and lines
```

The full coverage table is in [`backend/test-report.txt`](backend/test-report.txt). Regenerate it with `npm run test:report`. Tests use a separate SQLite file (`test.db`), which is reset before every run, so your development data is never touched.

## How AI was used

AI (Claude) acted as a pair-programming mentor: it suggested tests, implementations and refactors. I created the files, ran every command, confirmed the RED and GREEN results myself and committed each step. Commits written with AI help carry a `Co-authored-by: Claude <noreply@anthropic.com>` trailer. The exported chat conversations are in the [`prompts/`](prompts/) folder.

## Frontend

The React + Tailwind frontend is coming soon.