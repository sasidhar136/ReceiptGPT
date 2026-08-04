# ReceiptGPT

[![Continuous Integration](https://github.com/sasidhar136/ReceiptGPT/actions/workflows/ci.yml/badge.svg)](https://github.com/sasidhar136/ReceiptGPT/actions/workflows/ci.yml)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/database-postgresql-blue.svg)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Repository Demo](https://img.shields.io/badge/demo-github_repo-blueviolet.svg)](https://github.com/sasidhar136/ReceiptGPT)


An enterprise-ready, monorepo application designed to process receipts, perform optical character recognition (OCR), extract structured purchase information via Gemini/OpenAI models, store entries in PostgreSQL, and present interactive analytics and financial visualization dashboards.

---

## System Architecture

```mermaid
graph TD
    Client([React Frontend]) -->|HTTPS / REST API| Server[Express Backend Server]
    Client -->|Auth State| Firebase[Firebase Authentication]

    subgraph Backend Services
        Server -->|Image Processing| Sharp[Sharp Image Optimizer]
        Server -->|Text Recognition| Tesseract[Tesseract.js OCR Engine]
        Server -->|Structured Extraction| Gemini[Gemini/OpenAI Compatibility API]
        Server -->|Data Storage| Postgres[(PostgreSQL Database)]
    end
```

---

## Directory Structure

```
├── .github/                  # CI/CD Workflows and PR/Issue templates
├── client/                   # Frontend React + TypeScript application
│   ├── src/
│   │   ├── context/          # Application state & auth providers
│   │   ├── pages/            # View components (Dashboard, History, Upload)
│   │   ├── services/         # API abstraction layer
│   │   └── types/            # TypeScript interface declarations
│   └── vite.config.ts        # Vite build tool configuration
├── server/                   # Backend Express + TypeScript application
│   ├── src/
│   │   ├── config/           # Database and third-party integrations
│   │   ├── controllers/      # Route logic handlers
│   │   ├── middleware/       # JWT Authentication & error handling
│   │   ├── repositories/     # Data access layer (SQL queries)
│   │   ├── services/         # OCR, LLM extraction & domain logic
│   │   └── validation/       # Zod verification schemas
│   └── tsconfig.json         # Server typescript rules
├── database/                 # Database schemas and mock seeding files
└── docker-compose.yml        # Multi-container local orchestration (Postgres)
```

---

## Tech Stack & Integrations

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS, Lucide Icons, Recharts (analytics graphs).
- **Backend**: Express.js, TypeScript, PostgreSQL (pg client), Sharp (image manipulation), Zod (schema verification).
- **AI/OCR pipeline**: Tesseract.js (local OCR) combined with Gemini AI (structured parsing of products, prices, and classifications).
- **Database**: PostgreSQL (containerized with Docker).

---

## Development Setup

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker & Docker Compose](https://www.docker.com/)
- [Git](https://git-scm.com/)

### Step 1: Clone and Install Dependencies

```bash
git clone https://github.com/sasidhar136/ReceiptGPT.git
cd ReceiptGPT
npm install
```

### Step 2: Configure Environment Variables

Create `.env` files in both backend and frontend directories as outlined in their respective guides:

- Backend: `server/.env` (Database configurations, Firebase credentials, Gemini API key)
- Frontend: `client/.env` (Backend server target URL)

### Step 3: Run Database Containers

Start the PostgreSQL service using Docker:

```bash
docker-compose up -d
```

Apply database schemas:

```bash
psql -h localhost -U postgres -d receiptgpt -f database/schema.sql
```

### Step 4: Boot Development Servers

Run the backend and frontend simultaneously:

```bash
# In the root directory:
npm run dev:server
# In a separate terminal session:
npm run dev:client
```

---

## API Documentation Reference

All backend requests require authentication headers (`Authorization: Bearer <token>`).

| Method     | Endpoint               | Description                    | Payload Schema                     |
| :--------- | :--------------------- | :----------------------------- | :--------------------------------- |
| **POST**   | `/api/auth/register`   | Register a new user            | `{ email, password, displayName }` |
| **POST**   | `/api/auth/login`      | Authenticate existing user     | `{ email, password }`              |
| **POST**   | `/api/receipts/upload` | Process image & extract items  | Multipart `file` input             |
| **GET**    | `/api/receipts`        | Fetch history of receipts      | Query: `?page=1&limit=10`          |
| **GET**    | `/api/receipts/:id`    | View detailed receipt metadata | URL Param: `id`                    |
| **DELETE** | `/api/receipts/:id`    | Delete a receipt record        | URL Param: `id`                    |

---

## Code Quality Standards

This project enforces strict typescript and code style rules to ensure enterprise-grade stability:

```bash
# Format codebase using Prettier
npm run format

# Verify formatting guidelines
npm run format:check
```

Please refer to [CONTRIBUTING.md](CONTRIBUTING.md) for branch formatting, code submission checklists, and conventional commit rules.
