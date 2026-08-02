# ReceiptGPT Monorepo

A FAANG-level structured application designed to parse receipts, aggregate dynamic charts, and provide smart savings & nutritional advice.

## Repository Layout
- `client/`: React + TypeScript frontend application built with Vite and TailwindCSS.
- `server/`: Node.js + Express + TypeScript backend API serving REST endpoints, using Sharp for image processing, Tesseract.js for OCR, and OpenAI/Gemini compatibility for structured parsing.
- `database/`: Contains schema definitions and migration configurations for PostgreSQL.

## How to Boot

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Database Setup**:
   Ensure Docker is running and execute:
   ```bash
   docker-compose up -d
   ```
   Apply the migrations:
   ```bash
   psql -h localhost -U postgres -d receiptgpt -f database/schema.sql
   ```

3. **Running Local Services**:
   Start both client and server in dev modes:
   ```bash
   npm run dev:server
   # In another terminal:
   npm run dev:client
   ```
