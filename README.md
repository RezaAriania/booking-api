# Booking API 🗓️

A scalable and well-structured REST API for an appointment booking system, built with **Node.js**, **TypeScript**, and **PostgreSQL**. 

This project is built using **Clean Architecture** principles, ensuring separation of concerns, testability, and maintainability.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=Prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
[![CI](https://github.com/RezaAriania/booking-api/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/RezaAriania/booking-api/actions/workflows/ci.yml)

---

## 🏗️ Architecture Overview

This project uses a modular, layered architecture (inspired by NestJS) to keep the codebase clean and scalable:

* **Routes & Controllers**: Handle HTTP requests, validate input using `Zod`, and send responses.
* **Services**: Contain the core business logic and are completely decoupled from HTTP.
* **Repositories**: Handle database operations (Data Access Layer) using `Prisma ORM`.
* **Dependency Injection**: Wired together in `container.ts` files, making it easy to mock the database for unit testing or switch database providers.
* **Centralized Error Handling**: Custom error classes (`AppError`, `NotFoundError`, `ValidationError`) and Prisma database errors are mapped to proper HTTP status codes in a global middleware.

---

## 🔄 Data Flow & Architecture

The following diagram illustrates the request lifecycle and the separation of concerns within the application, following Clean Architecture principles.

Each layer has a specific responsibility, keeping business logic independent of HTTP concerns and database implementation details.
*(Dependency Injection is handled via `container.ts` files, decoupling the Services from specific database implementations).*

```mermaid
graph TD
    Client[Client / API Request]

    Routes[Routes]
    Controllers[Controllers]
    Validation[Zod Validation]
    Services[Services / Business Logic]
    Repositories[Repositories / Data Access]
    Prisma[Prisma ORM]
    DB[(PostgreSQL Database)]

    Client -->|HTTP Request| Routes
    Routes --> Controllers
    Controllers -->|Validate Input| Validation
    Validation -->|Validated Data| Services
    Services -->|Business Operations| Repositories
    Repositories --> Prisma
    Prisma --> DB

    DB -->|Query Results| Prisma
    Prisma --> Repositories
    Repositories --> Services
    Services -->|Result| Controllers
    Controllers -->|HTTP Response| Client

    style Client fill:#f9f9f9,stroke:#333,stroke-width:2px
    style DB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```

## 🚀 Tech Stack

* **Runtime**: Node.js
* **Language**: TypeScript (Strict mode)
* **Framework**: Express.js
* **Database**: PostgreSQL (via Docker)
* **ORM**: Prisma
* **Validation**: Zod
* **Authentication**: JWT + bcrypt
* **Testing**: Jest + Supertest
* **DevOps**: Docker & Docker Compose (multi-stage build)
* **API Documentation**: Swagger / OpenAPI 3.0 (via `swagger-jsdoc` + `swagger-ui-express`)
* **CI/CD**: GitHub Actions (lint, typecheck, test with PostgreSQL service, build)

---

## 🛡️ Key Engineering Highlights
* **Authentication & Authorization**: Password hashing with `bcrypt`, `JWT-based authentication`, `authGuard` middleware, and `roleGuard` (RBAC) restricting completion to STAFF / ADMIN.

* **Race Condition Protection (Concurrency)**: Prevents double-booking under concurrent requests using a `PostgreSQL EXCLUDE USING GIST` exclusion constraint combined with application-level overlap checks.

* **Atomic Status Transitions**: Cancel/complete operations use conditional atomic updates (`updateMany` with `status = BOOKED`) to prevent concurrent double-transitions.

* **Smart Database Error Mapping**: Custom error handler distinguishes between time-slot conflicts (TIME_CONFLICT), unique constraint violations (UNIQUE_CONFLICT), and foreign-key errors without leaking raw database internals.

* **Business Rules Validation**: Rejects appointments in the past, validates service duration, enforces working hours (09:00–18:00 UTC), and automatically calculates endTime from service duration.

* **Accurate Appointment Lifecycle**: `COMPLETED` is never inferred from elapsed time; it is explicitly confirmed by staff/admin. Derived `isPast` is computed on read for UI clarity, and `completedAt` / `cancelledAt` timestamps are recorded.

* **Pagination & Ordering**: User appointments are ordered chronologically and paginated (?page=1).

* **Dockerized**: Multi-stage Dockerfile with healthcheck-aware startup order and automatic Prisma migrations on container start.

* **Interactive API Documentation**: Swagger/OpenAPI 3.0 spec generated from JSDoc annotations in route files, served at `/api-docs` with JWT authorization persistence.

* **Automated Deployment**: Main branch auto-deploys to Railway after CI passes, running Prisma migrations on container start with a `/health` healthcheck.



## ⚙️ Quick Start (Docker)
The easiest way to run the entire stack (API + PostgreSQL + migrations) is with Docker Compose:

```bash
git clone https://github.com/RezaAriania/booking-api.git
cd booking-api
docker compose up --build -d
```
The API will be available at http://localhost:3000.


Verify the health endpoint:

```bash
curl http://localhost:3000/health
```

Open the interactive API documentation:

👉 **http://localhost:3000/api-docs**

The Swagger UI lets you explore and test every endpoint directly from the browser (including JWT authentication via the **Authorize** button).

Useful commands:

```bash
docker compose logs -f api   # follow API logs
docker compose down          # stop everything
```


## 🛠️ Local Development (without Docker for the API)

### Prerequisites
Make sure you have **Node.js** (v20+) and **Docker** installed on your machine.

### 1. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/RezaAriania/booking-api.git
cd booking-api
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory and add the following:

```env
DATABASE_URL="postgresql://admin:adminpassword@localhost:5432/booking_db?schema=public"
PORT=3000
JWT_SECRET="super_secret_key_change_in_production"
```

### 3. Start the Database

Run PostgreSQL in a Docker container:

```bash
docker compose up -d db
```

### 4. Run Database Migrations

Generate the Prisma client and apply migrations (includes the btree_gist exclusion constraint for race-condition protection):

#### Development
```bash
npx prisma migrate dev
npx prisma generate
```
#### Production
```bash
npx prisma migrate deploy
```

### 5. Start the Server

Run the application in development mode:

```bash
npm run dev
```

The API will be available at http://localhost:3000.

---

## 📡 API Endpoints

### Health:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` |Health check |

### Authentication:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive a JWT token |

**Example POST `/appointments` body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Services:

| Method | Endpoint | Auth | Description |
|--------|----------|-------------|-------------|
| GET | `/services` | Public | Get a list of all services |
| GET | `/services/:id` | Public | Get details of a specific service |
| POST | `/services` | Protected | Create a new service |
| PATCH | `/services/:id` | Protected | Update an existing service |
| DELETE | `/services/:id` | Protected | Delete a service |

> **Note:** Endpoints for creating, updating, and deleting services are protected. You must include the JWT token in the `Authorization` header as `Bearer <token>`.

### Example POST /services body:
```json
{
  "name": "Haircut",
  "price": 25,
  "duration": 30,
  "description": "Classic haircut"
}
```

### Appointments (Protected)

| Method | Endpoint | Access | Description |
|--------|----------|-------------|-------------|
| **POST** | `/appointments` | Authenticated | Book a new appointment |
| **GET** | `/appointments/my?page=1` | Authenticated | Get current user's appointments (paginated, ordered by startTime) |
| **GET** | `/appointments/:id` | Owner only | Get a specific appointment by ID |
| **PATCH** | `/appointments/:id/cancel` | Owner only | Cancel a booked appointment |
| **PATCH** | `/appointments/:id/reschedule` | Owner only | Reschedule a booked appointment |
| **PATCH** | `/appointments/:id/complete` | STAFF / ADMIN | Mark an ended appointment as completed |

**Example POST `/appointments` body:**
```json
{
  "serviceId": 1,
  "startTime": "2026-12-25T10:00:00.000Z"
}
```
Appointment lifecycle statuses: BOOKED → COMPLETED / CANCELLED / NO_SHOW

**Note:** Protected routes require the header Authorization: Bearer <JWT_TOKEN>. Responses include a derived isPast boolean so clients can distinguish past time slots from truly completed appointments.

## 🧪 Running Tests

The project includes unit tests (Services with mocked repositories) and integration tests (HTTP endpoints with Supertest).

#### Run all tests

```bash
npm test
```

#### Watch mode

```bash
npm run test:watch
```

#### Coverage report

```bash
npm run test:coverage
```

## 📖 API Documentation (Swagger)

Interactive OpenAPI documentation is available at:

**http://localhost:3000/api-docs**

### Testing protected endpoints

1. Call `POST /auth/login` and copy the returned `token`.
2. Click **Authorize** (top-right) and paste the token.
3. All protected endpoints can now be called directly from the UI.

> The `complete` endpoint requires a `STAFF` or `ADMIN` role. Newly registered users default to `CUSTOMER`; for local testing, promote a user with:
>
> ```bash
> docker compose exec db psql -U admin -d booking_db \
>   -c "UPDATE \"User\" SET role='ADMIN' WHERE email='admin@test.com';"
> ```


## ⚙️ Continuous Integration

Every push and pull request targeting `main` runs the GitHub Actions pipeline:

| Job | What it does |
| :--- | :--- |
| **Lint** | Runs ESLint on all TypeScript files |
| **Type Check** | Runs `tsc --noEmit` after generating the Prisma client |
| **Test** | Spins up a PostgreSQL service container, applies migrations, runs Jest with coverage |
| **Build** | Verifies the project compiles with `npm run build` |

Workflow file: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)


## 🌍 Live Demo

- **API Base URL**: `https://booking-api-production-402e18c8.up.railway.app`
- **Swagger UI**: `https://booking-api-production-402e18c8.up.railway.app/api-docs`
- **Health Check**: `https://booking-api-production-402e18c8.up.railway.app/health`


## 🗺️ Roadmap

- [x] **Clean Architecture Setup**: TypeScript, Express, Prisma, Docker, centralized error handling.
- [x] **Authentication & Authorization**: JWT-based authentication with `bcrypt`, `authGuard`, and `roleGuard` (RBAC).
- [x] **Services Module**: Full CRUD with Zod validation.
- [x] **Appointments Module**: Booking, time-slot conflict checking, working-hours validation, pagination, and Race Condition protection.
- [x] **Appointment Lifecycle**: Cancel, reschedule, complete (staff/admin), derived `isPast`, and status timestamps.
- [x] **Automated Testing**: Jest unit tests and Supertest integration tests.
- [x] **Dockerization**:  Multi-stage Dockerfile, Docker Compose with healthcheck and automatic migrations.
- [x] **API Documentation**: Swagger / OpenAPI integration at `/api-docs`.
- [x] **CI/CD**: GitHub Actions pipeline for lint, typecheck, test (with PostgreSQL), build, and automatic deployment to Railway.
- [ ] **Expanded Coverage**: Tests for `services` module and `authGuard`.
- [ ] **Staff / Resource Management**: Multi-provider scheduling support.
- [ ] **Business Hours Module**: Configurable working hours per business.
- [ ] **Scheduled Jobs**: Cron-based detection of no-show / pending appointments.