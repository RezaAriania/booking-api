# Booking API 🗓️

A scalable and well-structured REST API for an appointment booking system, built with **Node.js**, **TypeScript**, and **PostgreSQL**. 

This project is built using **Clean Architecture** principles, ensuring separation of concerns, testability, and maintainability.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=Prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

---

## 🏗️ Architecture Overview

This project uses a modular, layered architecture (inspired by NestJS) to keep the codebase clean and scalable:

* **Routes & Controllers**: Handle HTTP requests, validate input using `Zod`, and send responses.
* **Services**: Contain the core business logic and are completely decoupled from HTTP.
* **Repositories**: Handle database operations (Data Access Layer) using `Prisma ORM`.
* **Dependency Injection**: Wired together in `container.ts` files, making it easy to mock the database for unit testing or switch database providers.
* **Centralized Error Handling**: Custom error classes (`NotFoundError`, `ValidationError`) are mapped to proper HTTP status codes in a global middleware.

---

## 🚀 Tech Stack

* **Runtime**: Node.js
* **Language**: TypeScript (Strict mode)
* **Framework**: Express.js
* **Database**: PostgreSQL (via Docker)
* **ORM**: Prisma
* **Validation**: Zod
* **DevOps**: Docker & Docker Compose

---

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

Generate the Prisma client and apply migrations:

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

## 🔄 Data Flow & Architecture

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

    %% Request Flow
    Client -->|HTTP Request| Routes
    Routes --> Controllers
    Controllers -->|Validate Input| Validation
    Validation -->|Validated Data| Services
    Services -->|Business Operations| Repositories
    Repositories --> Prisma
    Prisma --> DB

    %% Response Flow
    DB -->|Query Results| Prisma
    Prisma --> Repositories
    Repositories --> Services
    Services -->|Result| Controllers
    Controllers -->|HTTP Response| Client

    style Client fill:#f9f9f9,stroke:#333,stroke-width:2px
    style DB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```



## 📡 API Endpoints

Services

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/services` | Get a list of all services |
| GET | `/services/:id` | Get details of a specific service |
| POST | `/services` | Create a new service |
| PATCH | `/services/:id` | Update an existing service |
| DELETE | `/services/:id` | Delete a service |

# Example POST request body:

```json
{
  "name": "Haircut",
  "price": 25,
  "duration": 30,
  "description": "Classic haircut"
}
```

### Authentication

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/auth/register` | Register a new user |
| **POST** | `/auth/login` | Login and receive a JWT token |

> **Note:** Endpoints for creating, updating, and deleting services are protected. You must include the JWT token in the `Authorization` header as `Bearer <token>`.


## 🗺️ Roadmap (Upcoming Features)

- [x] **Authentication & Authorization**: JWT-based authentication with user roles (Admin, Provider, Customer).
- [ ] **Appointments Module**: Booking logic with time-slot conflict checking.
- [ ] **Automated Testing**: Comprehensive unit and integration tests using Jest and Supertest.
- [ ] **API Documentation**: Swagger/OpenAPI integration.



