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