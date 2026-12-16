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
* **DevOps**: Docker & Docker Compose

---

## 🛡️ Key Engineering Highlights
Authentication & Authorization: Password hashing with bcrypt, JWT-based authentication, and authGuard middleware protecting write routes.

Race Condition Protection (Concurrency): Prevents double-booking under concurrent requests using a PostgreSQL EXCLUDE USING GIST exclusion constraint combined with application-level overlap checks.

Smart Database Error Mapping: Custom error handler distinguishes between time-slot conflicts (TIME_CONFLICT), unique constraint violations (UNIQUE_CONFLICT), and foreign-key errors without leaking raw database internals.

Business Rules Validation: Rejects appointments in the past, validates service duration, enforces working hours (09:00–18:00 UTC), and automatically calculates endTime from service duration.

Pagination & Ordering: User appointments are ordered chronologically and paginated (?page=1).


## ⚙️ Getting Started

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
PORT=3000
DATABASE_URL="postgresql://admin:adminpassword@127.0.0.1:5432/booking_db?schema=public"
```

### 3. Start the Database

Run PostgreSQL in a Docker container:

```bash
docker compose up -d
```

### 4. Run Database Migrations

Generate the Prisma client and apply migrations (includes the btree_gist exclusion constraint for race-condition protection):

```bash
npx prisma generate
npx prisma migrate dev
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

### Services:

| Method | Endpoint | Auth | Description |
|--------|----------|-------------|-------------|
| GET | `/services` | Public | Get a list of all services |
| GET | `/services/:id` | Public | Get details of a specific service |
| POST | `/services` | Protected | Create a new service |
| PATCH | `/services/:id` | Protected | Update an existing service |
| DELETE | `/services/:id` | Protected | Delete a service |

> **Note:** Endpoints for creating, updating, and deleting services are protected. You must include the JWT token in the `Authorization` header as `Bearer <token>`.

### Example POST request body:

```json
{
  "name": "Haircut",
  "price": 25,
  "duration": 30,
  "description": "Classic haircut"
}
```

<!-- ### Authentication -->

<!-- | Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/auth/register` | Register a new user |
| **POST** | `/auth/login` | Login and receive a JWT token | -->

### Appointments (Protected):

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/appointments` | Protected | Create a new service |
| GET | `/appointments/my?page=1` | Protected | Update an existing service |


### Example POST /appointments body:

```json
{
  "serviceId": 1,
  "startTime": "2026-12-25T10:00:00.000Z"
}
```
> **Note:** Note: Protected routes require the header Authorization: Bearer <JWT_TOKEN>.

### 🧪 Running Tests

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

## 🗺️ Roadmap (Upcoming Features)

- [x] **Clean Architecture Setup**: TypeScript, Express, Prisma, Docker, centralized error handling. 
- [x] **Authentication & Authorization**: JWT-based authentication with bcrypt and authGuard middleware.
- [x] **Services Module**: Full CRUD with Zod validation.
- [x] **Appointments Module**: Booking logic with time-slot conflict checking, working-hours validation, pagination, and Race Condition protection.
- [x] **Automated Testing**: Jest unit tests and Supertest integration tests.
- [ ] **Cancel & Reschedule Appointments**: Endpoints for cancelling and rescheduling with ownership checks.
- [ ] **Expanded Test Coverage**: Tests for Auth, Services, and ErrorHandler edge cases.
- [ ] **API Documentation**: Swagger/OpenAPI integration.
- [ ] **Staff / Resource Management**: Multi-provider scheduling support.
- [ ] **Business Hours Module**: Configurable working hours per business.



