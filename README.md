<a id="top"></a>

<div align="center">

# 🎟️ Event Ticket Booking System

**Search events, book tickets and manage seats. Built test-first.**

![Backend tests](https://img.shields.io/badge/Backend_tests-189_passing-success) ![Frontend tests](https://img.shields.io/badge/Frontend_tests-103_passing-success) ![Coverage](https://img.shields.io/badge/Backend_coverage-100%25-success)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white) ![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB) ![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![AWS EC2](https://img.shields.io/badge/AWS_EC2-FF9900?logo=amazonaws&logoColor=white)

**🌐 Live demo: [http://13.202.72.114](http://13.202.72.114)**
Admin: `admin@example.com` / `Admin@1234` · User: `user@example.com` / `User@1234`

[Features](#s0) · [Tech stack](#s1) · [Architecture](#s2) · [Setup](#s3) · [Deployment](#deploy) · [Scripts](#s4) · [API endpoints](#s5) · [Business rules](#s6) · [Design decisions](#s7) · [Tests](#s8) · [My AI Usage](#s10)

</div>

---

A full-stack web app where users search for events, book tickets and cancel bookings, and admins manage events and seats. It was built as a test-driven development (TDD) kata: a REST API in Express and a React frontend. It is deployed on AWS EC2 with Docker.

<a id="s0"></a>

## ✨ Features

**Users**
- Register and log in (JWT, token valid for 1 hour)
- See upcoming events and search them with filters
- Book tickets with a live total price
- View their own bookings and cancel them (with a confirmation step)
- Are logged out automatically when the session expires (on the next API call)

**Admins**
- Add, edit and delete events (delete asks for confirmation)
- Add extra seats to an event
- The admin page is visible only to admins

**User experience**
- Loading skeletons, success and error messages
- Visible focus ring, ARIA attributes, Escape closes dialogs
- Responsive layout (checked at 375, 768 and 1280 px)

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s1"></a>

## 🧰 Tech stack

| Part | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express 5, Prisma, SQLite, Zod, JWT (jsonwebtoken, bcryptjs) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Testing | Jest and Supertest (backend), Vitest and React Testing Library (frontend) |
| Deployment | Docker, Docker Compose, nginx, Docker Hub, AWS EC2 |

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s2"></a>

## 🏗️ Architecture

```mermaid
flowchart LR
    B[Browser: React app] -->|HTTP JSON + Bearer token| R[Routes]
    subgraph API[Express API]
        R --> C[Controllers]
        C --> S[Services]
        S --> P[Repositories]
        E[Error middleware]
    end
    P --> D[(SQLite via Prisma)]
```

- **Routes** map URLs to controllers and attach the auth middleware.
- **Controllers** read and validate the request and send the response.
- **Services** hold the business rules.
- **Repositories** talk to the database.
- **Error middleware** turns custom error classes into `{ "error": "message" }`.

```text
event-ticket-booking/
|-- backend/              Express API, Prisma schema and migrations, tests, seed script, Dockerfile
|-- frontend/             React app, Dockerfile, nginx.conf
|-- prompts/              Exported AI chat conversations
|-- docker-compose.yml    Runs the backend and frontend containers
|-- README.md
```

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s3"></a>

## 🚀 Setup on a fresh computer

### Requirements

- Git
- Node.js (current LTS release) and npm

```bash
git clone https://github.com/GitadarshSingh/event-ticket-booking.git
cd event-ticket-booking
```

### 1. Backend (first terminal)

```bash
cd backend
npm install
```

Create the `.env` file:

```bash
cp .env.example .env              # macOS / Linux
Copy-Item .env.example .env       # Windows PowerShell
```

| Variable | Meaning | Example |
|---|---|---|
| `PORT` | API port | `3000` |
| `DATABASE_URL` | SQLite database file | `file:./dev.db` |
| `JWT_SECRET` | Secret used to sign tokens. Set your own long random string | |
| `CORS_ORIGIN` | Frontend address allowed to call the API | `http://localhost:5173` |

Never commit `.env`. Then generate the Prisma client, apply the migrations, load demo data and start the API:

```bash
npm run db:generate
npx prisma migrate deploy
npm run seed
npm run dev
```

The API runs on `http://localhost:3000`.

### 2. Frontend (second terminal)

```bash
cd frontend
npm install
cp .env.example .env              # macOS / Linux
Copy-Item .env.example .env       # Windows PowerShell
npm run dev
```

`VITE_API_URL` in `.env` must point to the API (`http://localhost:3000/api`). Open `http://localhost:5173`.

### Demo accounts

`npm run seed` creates two users and 12 events (all four categories, one sold out, one in the past). Running it again resets them.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@1234` |
| User | `user@example.com` | `User@1234` |

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="deploy"></a>

## ☁️ Deployment (AWS EC2 + Docker)

The live app runs at **http://13.202.72.114** on one AWS EC2 instance (Amazon Linux 2023, t3.small) with an Elastic IP, so the address does not change when the instance restarts.

```mermaid
flowchart LR
    U[Browser] -->|port 80| N[frontend container: nginx]
    N -->|serves React build| U
    N -->|/api requests| A[backend container: Express API]
    A --> V[(Docker volume: SQLite file)]
```

- **Images:** built on my PC and pushed to Docker Hub as `adarshwithdocker/event-ticket-booking:backend` and `adarshwithdocker/event-ticket-booking:frontend`. The EC2 server only pulls them, so the small instance does not need to build anything.
- **Frontend container:** nginx serves the React build and forwards `/api` requests to the backend container, so the browser talks to one address only.
- **Backend container:** runs `prisma migrate deploy`, then starts the API.
- **Data:** SQLite is stored in a Docker volume, so data survives container restarts.
- **Network:** only port 80 (HTTP) is open to the internet, plus SSH for the admin.

**Build and push (on my PC):**

```bash
docker build -t adarshwithdocker/event-ticket-booking:backend ./backend
docker build -t adarshwithdocker/event-ticket-booking:frontend ./frontend
docker push adarshwithdocker/event-ticket-booking:backend
docker push adarshwithdocker/event-ticket-booking:frontend
```

**Run (on EC2, in a folder with `docker-compose.yml` and a `.env` file):**

```bash
docker compose up -d
docker compose exec backend npm run seed   # demo data, first time only
```

The server `.env` holds two values and is never committed:

| Variable | Meaning |
|---|---|
| `JWT_SECRET` | Random secret used to sign tokens (`openssl rand -hex 32`) |
| `PUBLIC_HOST` | Public address of the server, used for the CORS setting |

**Known limits:** the site uses HTTP only (no HTTPS), and the demo data can be changed by anyone who logs in as admin.

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s4"></a>

## 📜 Scripts

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API with auto-reload |
| backend | `npm run build` | Compile TypeScript to `dist/` |
| backend | `npm start` | Run the compiled server |
| backend | `npm run seed` | Create demo users and events |
| backend | `npm test` | Reset the test database and run all tests |
| backend | `npm run test:coverage` | Run tests with the coverage table |
| backend | `npm run test:report` | Save test and coverage output to `test-report.txt` |
| frontend | `npm run dev` | Start the Vite dev server |
| frontend | `npm run build` | Type-check and build for production |
| frontend | `npx vitest run` | Run all frontend tests once |

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s5"></a>

## 🔌 API endpoints

Base URL: `http://localhost:3000` locally, `http://13.202.72.114` on the live server. Every endpoint except health, register and login needs the header `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method | Path | Who | Request | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/health` | Public | - | 200 `{ status: "ok" }` | - |
| POST | `/api/auth/register` | Public | `{ name, email, password }` | 201 `{ user }` | 400, 409 |
| POST | `/api/auth/login` | Public | `{ email, password }` | 200 `{ token, user }` | 400, 401 |
| GET | `/api/events` | Logged in | - | 200 `{ events }` | 401 |
| GET | `/api/events/search` | Logged in | query: `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`, `includePast` | 200 `{ events }` | 400, 401 |
| POST | `/api/events` | Admin | `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }` | 201 `{ event }` | 400, 401, 403, 409 |
| PUT | `/api/events/:id` | Admin | at least one event field | 200 `{ event }` | 400, 401, 403, 404, 409 |
| DELETE | `/api/events/:id` | Admin | - | 204 | 401, 403, 404 |
| POST | `/api/events/:id/add-seats` | Admin | `{ seats }` | 200 `{ event }` | 400, 401, 403, 404 |
| POST | `/api/events/:id/book` | Logged in | `{ tickets }` | 201 `{ booking }` | 400, 401, 404 |
| GET | `/api/bookings/me` | Logged in | - | 200 `{ bookings }` | 401 |
| POST | `/api/bookings/:id/cancel` | Booking owner | - | 200 `{ booking }` | 400, 401, 403, 404, 409 |

Categories: `concert`, `conference`, `sports`, `theatre`. Booking status: `CONFIRMED`, `CANCELLED`.

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s6"></a>

## 📏 Business rules

**Events**
- Event codes are unique. An event may keep its own code when edited.
- Ticket price and seats cannot be negative. Seats must be a whole number.
- Extra seats must be a whole number, at least 1.
- The event list shows only upcoming events, soonest first. Search can include past events with `includePast=true`.
- Deleting an event also deletes its bookings.

**Booking**
- An event that has started (including exactly at its start time) cannot be booked.
- Tickets must be a whole number, at least 1, and not more than the seats left.
- The total price uses the price at booking time, rounded to 2 decimals.

**Cancelling**
- Only the owner can cancel a booking.
- A booking can be cancelled only once, and only before the event starts.
- Cancelled seats go back to the event.

**Accounts**
- Emails are unique and passwords need at least 8 characters.
- New registrations always get the USER role.

**Search**
- `minPrice` cannot be more than `maxPrice`, and `dateFrom` cannot be after `dateTo`.
- A date-only `dateTo` includes that whole day.

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s7"></a>

## 💡 Design decisions

- **Layered backend:** each layer has one job, so business rules are easy to test.
- **Injected repositories and clock:** services do not depend directly on Prisma or the system time.
- **No overselling:** seats are decreased only if enough are left, in one database command inside a transaction. Cancelling uses the same idea, so a booking cannot be cancelled twice.
- **Safe login:** the same error for an unknown email and a wrong password, and a password comparison runs in both cases to reduce timing leaks.
- **Validation with Zod:** bad input is rejected before it reaches the business logic.
- **Separate test database:** tests never touch development data.
- **One public port:** nginx serves the frontend and proxies `/api`, so the backend is not exposed directly.
- **Images built locally:** the small EC2 server pulls ready images from Docker Hub instead of building them.

**Known trade-offs**
- SQLite keeps setup simple but allows only one write at a time.
- The token is stored in `localStorage`, which is simple but readable by injected scripts (XSS).
- Prices are stored as floating-point numbers. A real payment system should use integers (paise or cents) or a decimal type.
- The live site uses plain HTTP. A real product should add HTTPS with a domain name.

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s8"></a>

## 🧪 Tests

The project was built test-first: a failing test (RED), the smallest code to pass it (GREEN), then cleanup (REFACTOR).

```bash
cd backend
npm test

cd ../frontend
npx vitest run
```

Backend tests use a separate SQLite file configured in `backend/.env.test` (test-only values), which is reset before every run.

<details>
<summary><b>📊 Backend test report (189 tests)</b></summary>

Output of `npm run test:report`, also saved in [`backend/test-report.txt`](backend/test-report.txt):

```text
PASS src/tests/events.test.ts (8.628 s)
PASS src/tests/events-read.test.ts
PASS src/tests/auth.test.ts
PASS src/tests/booking.test.ts
PASS src/tests/bookings.test.ts
PASS src/tests/add-seats.test.ts
PASS src/tests/error-handler.test.ts
PASS src/app.test.ts
PASS src/tests/auth-middleware.test.ts
PASS src/tests/parse-body.test.ts
PASS src/tests/prisma-event.repository.test.ts
PASS src/tests/prisma-user.repository.test.ts
PASS src/tests/seed-data.test.ts
PASS src/test-utils/db.test.ts
PASS src/tests/app-errors.test.ts
PASS src/tests/booking-cancel.service.test.ts
PASS src/tests/config-env.test.ts
PASS src/tests/booking.service.test.ts
PASS src/tests/require-admin.test.ts
PASS src/tests/request-helpers.test.ts
PASS src/utils/clock.test.ts
PASS src/db/prisma.test.ts
-------------------------------|---------|----------|---------|---------|-------------------
File                           | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------------------|---------|----------|---------|---------|-------------------
All files                      |     100 |      100 |     100 |     100 |                   
 src                           |     100 |      100 |     100 |     100 |                   
  app.ts                       |     100 |      100 |     100 |     100 |                   
 src/config                    |     100 |      100 |     100 |     100 |                   
  env.ts                       |     100 |      100 |     100 |     100 |                   
 src/controllers               |     100 |      100 |     100 |     100 |                   
  auth.controller.ts           |     100 |      100 |     100 |     100 |                   
  booking.controller.ts        |     100 |      100 |     100 |     100 |                   
  event.controller.ts          |     100 |      100 |     100 |     100 |                   
  request-helpers.ts           |     100 |      100 |     100 |     100 |                   
 src/db                        |     100 |      100 |     100 |     100 |                   
  prisma.ts                    |     100 |      100 |     100 |     100 |                   
 src/errors                    |     100 |      100 |     100 |     100 |                   
  app-errors.ts                |     100 |      100 |     100 |     100 |                   
  messages.ts                  |     100 |      100 |     100 |     100 |                   
 src/middleware                |     100 |      100 |     100 |     100 |                   
  authenticate.ts              |     100 |      100 |     100 |     100 |                   
  error-handler.ts             |     100 |      100 |     100 |     100 |                   
  not-found.ts                 |     100 |      100 |     100 |     100 |                   
  require-admin.ts             |     100 |      100 |     100 |     100 |                   
 src/repositories              |     100 |      100 |     100 |     100 |                   
  prisma-booking.repository.ts |     100 |      100 |     100 |     100 |                   
  prisma-errors.ts             |     100 |      100 |     100 |     100 |                   
  prisma-event.repository.ts   |     100 |      100 |     100 |     100 |                   
  prisma-user.repository.ts    |     100 |      100 |     100 |     100 |                   
 src/routes                    |     100 |      100 |     100 |     100 |                   
  auth.routes.ts               |     100 |      100 |     100 |     100 |                   
  booking.routes.ts            |     100 |      100 |     100 |     100 |                   
  event.routes.ts              |     100 |      100 |     100 |     100 |                   
  health.routes.ts             |     100 |      100 |     100 |     100 |                   
 src/seed                      |     100 |      100 |     100 |     100 |                   
  seed-data.ts                 |     100 |      100 |     100 |     100 |                   
 src/services                  |     100 |      100 |     100 |     100 |                   
  auth.service.ts              |     100 |      100 |     100 |     100 |                   
  booking.service.ts           |     100 |      100 |     100 |     100 |                   
  event-rules.ts               |     100 |      100 |     100 |     100 |                   
  event.service.ts             |     100 |      100 |     100 |     100 |                   
 src/utils                     |     100 |      100 |     100 |     100 |                   
  clock.ts                     |     100 |      100 |     100 |     100 |                   
 src/validation                |     100 |      100 |     100 |     100 |                   
  auth.schemas.ts              |     100 |      100 |     100 |     100 |                   
  booking.schemas.ts           |     100 |      100 |     100 |     100 |                   
  event-search.schemas.ts      |     100 |      100 |     100 |     100 |                   
  event.schemas.ts             |     100 |      100 |     100 |     100 |                   
  parse-body.ts                |     100 |      100 |     100 |     100 |                   
-------------------------------|---------|----------|---------|---------|-------------------

Test Suites: 22 passed, 22 total
Tests:       189 passed, 189 total
Snapshots:   0 total
Time:        25.918 s, estimated 33 s
Ran all test suites.

```

</details>

### Frontend test result

```text
 Test Files  23 passed (23)
      Tests  103 passed (103)
```

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s9"></a>

## 📸 Screenshots to take
## 📸 Application Screenshots

### 1. Login Page
![Login Page](./Login.png)

### 2. Booking Modal
![Booking Modal](./Booking%20modal.png)

### 3. My Bookings Page
![My Bookings Page](./My%20Bookings%20page.png)

### 4. Admin Dashboard
![Admin Dashboard](./Admin%20Dashboard.png)

### 6. Booking Cancellation

![Booking Cancellation](./Booking%20Cancellation.png)

### 7. Backend Tests with Coverage

![Backend Test Coverage](./backend-test-coverage.png)

### 8. Frontend Test Results

![Frontend Test Results](./frontend-test-results.png)

<details>
<summary><b>Screenshot checklist</b></summary>

- [ ] Register page with validation messages
- [ ] Login page with the "Invalid email or password" error
- [ ] Home page loading skeletons (use browser network throttling)
- [ ] Home page with event cards, logged in as USER (include the sold-out event)
- [ ] Home page with search filters applied
- [ ] Booking modal showing the live total
- [ ] Booking modal with an invalid ticket count
- [ ] Success toast after booking
- [ ] My Bookings with a confirmed booking
- [ ] Cancel confirmation dialog
- [ ] My Bookings after cancelling
- [ ] Admin page with the add event form, logged in as ADMIN
- [ ] Admin form with a duplicate event code error
- [ ] Admin edit form filled with an event
- [ ] Admin delete confirmation
- [ ] Admin add seats box
- [ ] Home page at 375 px width (mobile)
- [ ] Terminal: backend tests with coverage
- [ ] Terminal: frontend tests passing
- [ ] Live app opened at http://13.202.72.114

</details>

<p align="right"><a href="#top">⬆ Back to top</a></p>

<a id="s10"></a>

## 🤖 My AI Usage

### Tools used

- Claude (used for most of the project: tests, code, refactoring, debugging, deployment steps and README)

### How I used them

AI suggested tests, implementations and refactors. I created the files, ran the commands, confirmed the RED and GREEN results and committed each step. Commits written with AI help carry a `Co-authored-by: Claude <noreply@anthropic.com>` trailer. Exported chats are in [`prompts/`](prompts/).


### Reflection: how AI impacted my workflow

**What became easier**

I was new to Node and TypeScript. Claude helped me learn step by step.
For example, it compared Controller, Service and Repository with Spring Boot, so I understood them faster.
It also helped me set up tools like Prisma, JWT, Vite and Tailwind, and guided me through the Docker and EC2 deployment one step at a time.

**What problems I faced**

AI was not always correct, so I had to check its work.
For example, the health API was first made at `/health`, but the task needed `/api/health`.
Some mistakes were mine. For example, `mkdir -p` did not work in PowerShell, so I used commas instead.
During deployment, a Docker push timed out and an IP placeholder was pasted by mistake, so I read the error messages and fixed each one.
I ran the tests, checked `git status` and tested the app in the browser.

**What I learned from TDD**

In TDD, I write the test first and then the code.
For example, a test can say that the button must be disabled for a sold out event. The test fails first. After I write the code, it passes.
Then I can clean the code without fear, because the tests tell me if something breaks.
I also learned that tests do not catch everything, so I still check the app myself.

<p align="right"><a href="#top">⬆ Back to top</a></p>
