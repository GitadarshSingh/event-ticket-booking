<a id="top"></a>

<div align="center">

# 🎟️ Event Ticket Booking System

### AI prompts used to build it with Test-Driven Development

![TDD](https://img.shields.io/badge/TDD-Red%20%E2%86%92%20Green%20%E2%86%92%20Refactor-success) ![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20TypeScript-339933) ![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB) ![AI](https://img.shields.io/badge/Pair%20programmer-Claude-D97757)

</div>

> [!NOTE]
> These are the prompts I used with Claude. I have only formatted them for readability; the wording is the same.

## 📑 Contents

| Phase | Prompts |
|---|---|
| 🧰 **Setup** | [0. Master context](#p0)<br>[1. Install tools and create the repo](#p1)<br>[2. Backend scaffold and test harness](#p2)<br>[3. Database schema](#p3) |
| 🔐 **Authentication** | [4. Authentication (TDD)](#p4)<br>[5. Auth middleware and admin guard (TDD)](#p5) |
| ⚙️ **Core backend** | [6. Events CRUD (TDD)](#p6)<br>[7. Listing and search (TDD)](#p7)<br>[8. Add seats (TDD)](#p8)<br>[9. Booking (TDD, the most important part)](#p9)<br>[10. My bookings and cancellation (TDD)](#p10) |
| ✅ **Backend quality** | [11. Backend quality pass](#p11) |
| 🎨 **Frontend** | [12. Frontend scaffold](#p12)<br>[13. Login and register pages](#p13)<br>[14. Events dashboard, search and booking](#p14)<br>[15. My Bookings page](#p15)<br>[16. Admin UI](#p16)<br>[17. Polish and responsiveness](#p17) |
| 🚀 **Docs, submission and deployment** | [18. README and documentation](#p18)<br>[19. Final checks and submission](#p19)<br>[20. Deployment (bonus)](#p20) |

---

# 🧰 Setup

<a id="p0"></a>

## Prompt 0: Master context (paste first, every new chat)

You are my senior mentor and pair-programmer. I am a complete beginner, so explain every step in simple words and tell me exactly what to type. I use a Windows PC with VS Code and PowerShell.

We are building a TDD kata: "Event Ticket Booking System", a full-stack app, from scratch.

### Stack

- Backend: Node.js + TypeScript + Express, Prisma ORM, SQLite file database (never in-memory), JWT auth (jsonwebtoken + bcrypt), validation with Zod, tests with Jest + Supertest. Use a separate test database file.
- Frontend: React (Vite) + TypeScript, Tailwind CSS, React Router. HTML5/CSS3 semantic markup.
- Repo layout: `/backend`, `/frontend`, `/prompts`, `README.md`

### Requirements

API:

- `POST /api/auth/register`, `POST /api/auth/login` (JWT)
- `POST /api/events` (admin only), `GET /api/events` (upcoming events), `GET /api/events/search` (name, venue, category, date range, price range), `PUT /api/events/:id` (admin), `DELETE /api/events/:id` (admin)
- `POST /api/events/:id/book` (body: `{ "tickets": 2 }`, seats decrease), `POST /api/events/:id/add-seats` (admin, body: `{ "seats": 50 }`)
- `GET /api/bookings/me`, `POST /api/bookings/:id/cancel` (only the booking owner)
- All endpoints except register and login require a JWT.

Event fields: unique id, unique event code, name, venue, category (concert, conference, sports, theatre), date and time, ticket price, seats available.

Business rules:

1. Event code must be unique. Creating or updating with an existing code is rejected with a clear error.
2. Tickets must be a whole number >= 1 and <= seats available. Otherwise reject with a clear error and leave seats unchanged.
3. Past events cannot be booked.
4. Every booking stores: user, event, number of tickets, total price (price at booking time x tickets), booking date/time, status (confirmed or cancelled).
5. Only the user who made a booking can cancel it, only before the event starts. Cancelling sets status to cancelled and returns the tickets to seats available. A booking cannot be cancelled twice.

Frontend: register/login forms; dashboard of upcoming events; search and filter; a Book button that lets the user choose the ticket count (disabled if sold out or already started); a My Bookings page with a Cancel button on cancellable bookings; admin UI to add, update and delete events and add seats. It must be beautiful, responsive and have a great UX.

### Strict process rules

- TDD: for every feature, first write FAILING tests (RED) and show me the test run failing, then write the minimum code to pass (GREEN), then REFACTOR. Never write feature code before its test.
- Clean code: SOLID, layered structure (routes -> controllers -> services -> repositories), clear names, meaningful comments, custom error classes and one error-handling middleware.
- Git: give me commit commands after each RED, GREEN and REFACTOR step, using conventional prefixes (`test:`, `feat:`, `refactor:`, `chore:`, `docs:`). Every commit where you helped must end with this trailer, written so it works in PowerShell using multiple `-m` flags:

```powershell
git commit -m "feat: short title" -m "What AI did and what I did" -m "Co-authored-by: Claude <noreply@anthropic.com>"
```

- Never commit secrets. Use `.env` and provide `.env.example`.
- After each step, tell me: what we did, why, and what to run to verify.

Reply "Ready" and wait for my first task.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# ⚙️ Project setup

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p1"></a>

## Prompt 1: Install tools and create the repo

**Task 1: Environment and repo setup.**

1. Tell me what to install on Windows (Node.js LTS, Git, VS Code) and the commands to verify each version.
2. Help me set git `user.name` and `user.email`.
3. Create a new project folder, run `git init`, and create the folders `backend`, `frontend`, `prompts`, plus a `.gitignore` (`node_modules`, `.env`, `*.db`, `coverage`, `dist`) and a starter `README.md`.
4. Add a `prompts/README.md` note saying that all AI chat exports are stored here.
5. Give me the first commit command (`chore: initialise repository`) with the co-author trailer.

Explain every command briefly.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p2"></a>

## Prompt 2: Backend scaffold and test harness

**Task 2: Backend scaffold, using TDD from the start.**

1. In `/backend`: set up npm, TypeScript, Express, Prisma with SQLite, Jest + ts-jest + Supertest, Zod, bcrypt, jsonwebtoken, dotenv. Give the exact commands and the config files (`tsconfig`, `jest.config`, `.env.example`).
2. Separate `app.ts` (creates the Express app) from `server.ts` (starts listening), so Supertest can import the app.
3. Configure a separate test database file and a script that resets it between test runs.
4. TDD a `GET /api/health` endpoint: RED (write the failing test and show it fail), GREEN, then REFACTOR.
5. Add npm scripts: `dev`, `build`, `test`, `test:coverage`.

Give me commit commands for each stage.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p3"></a>

## Prompt 3: Database schema

**Task 3: Design the database with Prisma.**

Create models:

- **User** (id, name, email unique, passwordHash, role USER/ADMIN)
- **Event** (id, eventCode unique, name, venue, category, dateTime, ticketPrice, seatsAvailable)
- **Booking** (id, userId, eventId, tickets, totalPrice, bookedAt, status CONFIRMED/CANCELLED)

with relations and sensible indexes.

Explain each field in simple words, run the migration, and set up a test helper that cleans all tables before each test. Add the repository layer interfaces (`UserRepository`, `EventRepository`, `BookingRepository`) so services can depend on abstractions. Give me the commit.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# 🔐 Authentication and security

<p align="right"><a href="#top">⬆ Back to top</a></p>

---

# 🔐 Authentication

<a id="p4"></a>

## Prompt 4: Authentication (TDD)

**Task 4: Authentication with strict TDD.**

First write ALL failing tests, then implement:

- Register: validation (name, valid email, password min 8 chars), duplicate email -> 409, password stored hashed, new users get role USER, response never includes the password hash.
- Login: wrong email or password -> 401 with a generic message, success returns a JWT containing user id and role.

Show me the failing run (RED) and commit, then implement (GREEN) and commit, then refactor and commit.

Also write a short beginner explanation of how JWT works.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p5"></a>

## Prompt 5: Auth middleware and admin guard (TDD)

**Task 5: Protect routes.**

TDD an `authenticate` middleware (missing, malformed or expired token -> 401) and a `requireAdmin` middleware (normal user -> 403). Create a tiny test-only protected route to prove both work. Add a custom error class set (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) and one central error handler that returns consistent JSON like `{ "error": "message" }`. Give me the commits for RED, GREEN, REFACTOR.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# 🎟️ Core backend features

<p align="right"><a href="#top">⬆ Back to top</a></p>

---

# ⚙️ Core backend

<a id="p6"></a>

## Prompt 6: Events CRUD (TDD)

**Task 6: Events create, update and delete (admin only), strict TDD.**

Tests first, covering:

- admin can create
- normal user gets 403
- no token gets 401
- missing or invalid fields -> 400
- category must be one of concert, conference, sports, theatre
- price >= 0
- seats >= 0 whole number
- duplicate eventCode on create -> 409 with a clear message
- update with another event's code -> 409
- updating with its own code is fine
- update or delete of a missing event -> 404
- delete works

Then implement through the service and repository layers. Commit at RED, GREEN, REFACTOR.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p7"></a>

## Prompt 7: Listing and search (TDD)

**Task 7: `GET /api/events` and `GET /api/events/search`, strict TDD.**

- `GET /api/events` returns only upcoming events (dateTime in the future), sorted by date ascending.
- `GET /api/events/search` supports query params: name (partial, case-insensitive), venue, category, dateFrom, dateTo, minPrice, maxPrice, and any combination of them. It only returns upcoming events unless I say otherwise.

Test edge cases: no results, minPrice > maxPrice -> 400, invalid dates -> 400, combined filters.

Use an injectable Clock so that tests don't depend on the real time. Give me commits at each stage.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p8"></a>

## Prompt 8: Add seats (TDD)

**Task 8: `POST /api/events/:id/add-seats` (admin only), strict TDD.**

Tests: admin adds seats and the total increases; user -> 403; seats must be a whole number >= 1 (reject 0, negative, decimals, strings, missing); event not found -> 404; seats unchanged on invalid input. Then implement and commit at each stage.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p9"></a>

## Prompt 9: Booking (TDD, the most important part)

**Task 9: `POST /api/events/:id/book`, strict TDD.** This is the most important feature, so be thorough.

Tests first:

- Success: seats decrease by the ticket count, a booking is stored with user, event, tickets, totalPrice = price x tickets (price at booking time), bookedAt, status CONFIRMED.
- tickets missing, 0, negative, decimal, string -> 400 and seats unchanged.
- tickets > seats available -> 400 with a clear message and seats unchanged.
- Booking exactly the remaining seats works and the event becomes sold out.
- Past event -> rejected.
- Event not found -> 404; no token -> 401.
- Price changes after booking must NOT change the old booking's totalPrice.
- Concurrency: two simultaneous bookings for the last seats must never oversell.

Implement it with a database transaction and an atomic conditional update so seats can never go below zero. Explain in simple words why this matters. Commit at RED, GREEN, REFACTOR.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p10"></a>

## Prompt 10: My bookings and cancellation (TDD)

**Task 10: `GET /api/bookings/me` and `POST /api/bookings/:id/cancel`, strict TDD.**

Tests first:

- `/me` returns only the logged-in user's bookings (newest first) with event details.
- Cancel: owner can cancel a confirmed booking before the event starts -> status CANCELLED and seats returned to the event.
- Another user's cancel attempt -> 403; booking not found -> 404; event already started -> rejected; cancelling twice -> rejected and seats not returned twice; no token -> 401.

Make the cancel flow transactional. Commit at each stage.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# ✅ Backend quality

<p align="right"><a href="#top">⬆ Back to top</a></p>

---

# ✅ Backend quality

<a id="p11"></a>

## Prompt 11: Backend quality pass

**Task 11: Review the backend.**

1. Run the full test suite with coverage and show me the summary. Add tests for any gap under 90% coverage.
2. Review the code for SOLID and clean code issues: long functions, duplicated logic, missing comments, unclear names. Refactor them without breaking tests.
3. Add a seed script (`npm run seed`) with one admin, one normal user, and around 12 varied upcoming events across all four categories (include one sold out and one past event).
4. Add API docs (a short endpoint table in the README, or a Swagger/OpenAPI file).
5. Give me the commits and save the test report output to a file I can paste into the README.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# 🎨 Frontend

<p align="right"><a href="#top">⬆ Back to top</a></p>

---

# 🎨 Frontend

<a id="p12"></a>

## Prompt 12: Frontend scaffold

**Task 12: Frontend setup.**

In `/frontend`, create a React + TypeScript app with Vite, set up Tailwind CSS (use the current recommended setup), React Router, and Vitest + React Testing Library. Create the folder structure (pages, components, api, context, hooks).

Build:

- an API client that attaches the JWT and logs the user out on a 401
- an AuthContext (login, logout, user role)
- ProtectedRoute and AdminRoute components
- a responsive Navbar

Add a `.env.example` with the API URL, and enable CORS in the backend. TDD the ProtectedRoute behaviour (redirects when not logged in). Give me commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p13"></a>

## Prompt 13: Login and register pages

**Task 13: Build the Register and Login pages.**

They should have a clean modern design, client-side validation with clear messages, loading states, server error display, and redirect to the dashboard after login. Write the component tests first (form validation, error messages, successful submit). Make it mobile-friendly. Give me commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p14"></a>

## Prompt 14: Events dashboard, search and booking

**Task 14: Events dashboard.**

Build the home page showing upcoming events as attractive cards (category badge, date/time, venue, price, seats left). Add a search/filter bar (name, venue, category, date range, price range) that calls the search API, plus loading, empty and error states.

Each card has a Book button that opens a modal with a ticket count picker (min 1, max seats left) and a live total price. The button must be disabled and labelled "Sold out" or "Started" when appropriate. Show success and error toasts. Write tests first for the button states and the modal validation. Give me commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p15"></a>

## Prompt 15: My Bookings page

**Task 15: My Bookings page.**

List the user's bookings (event name, venue, date, tickets, total price, booked at, status badge). Show a Cancel button only on confirmed bookings whose event hasn't started, with a confirmation dialog and success/error feedback. Handle the empty state nicely. Write tests first and give me commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p16"></a>

## Prompt 16: Admin UI

**Task 16: Admin features, visible only to admin users.**

Build an admin page with: a form to add an event, edit an existing event, delete an event (with confirmation), and add seats to an event. Show backend errors clearly (for example "event code already exists"). Write tests first for the form validation and for non-admins being blocked from the page. Give me commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p17"></a>

## Prompt 17: Polish and responsiveness

**Task 17: UX polish.**

Review all pages for responsiveness (mobile, tablet, desktop), accessibility (labels, focus states, aria attributes, contrast), consistent colours and spacing, and loading skeletons. Suggest and apply improvements to make the design look professional and creative. Run the frontend tests and fix any failures. Give me the commits.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

---

# 🚀 Delivery

<p align="right"><a href="#top">⬆ Back to top</a></p>

---

# 🚀 Docs, submission and deployment

<a id="p18"></a>

## Prompt 18: README and documentation

**Task 18: Write the README.md.**

Include: a clear project explanation, features, tech stack, architecture diagram (text or Mermaid), step-by-step setup for backend and frontend on a fresh computer (install, .env, migrate, seed, run), how to run tests, the test report (paste the real coverage output), a list of screenshots I need to take (tell me exactly which pages and states), the business rules, design decisions, and a "My AI Usage" section as a template with these headings: tools used, how I used them, reflection on how AI impacted my workflow. Leave placeholders for me to write the reflection in my own honest words.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p19"></a>

## Prompt 19: Final checks and submission

**Task 19: Final submission check.**

1. Give me a checklist to verify: all work committed, the git log shows red-green-refactor, AI-assisted commits have the Co-authored-by trailer, no secrets in the repo, the `prompts/` folder has every chat exported unedited, and the README is complete.
2. Show me the commands to list commits missing the trailer so I can check.
3. Show me how to create and verify the bundle: `git bundle create <my-full-name>.bundle --all`, then `git bundle verify <my-full-name>.bundle`. Also explain how to push to a public GitHub repo as the alternative.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="p20"></a>

## Optional Prompt 20: Deployment (bonus)

**Task 20 (optional): Help me deploy.**

Suggest the simplest free option for the backend with a database, and for the frontend (for example Render/Railway and Vercel/Netlify). Give step-by-step instructions, environment variable setup and CORS changes. Note that SQLite files can be wiped on some hosts, so recommend a persistent option or PostgreSQL if needed.

<p align="right"><a href="#-contents">⬆ Back to contents</a></p>

<p align="right"><a href="#top">⬆ Back to top</a></p>
