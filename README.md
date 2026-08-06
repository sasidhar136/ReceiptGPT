# ReceiptGPT

[![Continuous Integration](https://github.com/sasidhar136/ReceiptGPT/actions/workflows/ci.yml/badge.svg)](https://github.com/sasidhar136/ReceiptGPT/actions/workflows/ci.yml)
[![Python Version](https://img.shields.io/badge/python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI Framework](https://img.shields.io/badge/framework-FastAPI-009688.svg)](https://fastapi.tiangolo.com/)
[![React Version](https://img.shields.io/badge/react-19.0.0-61dafb.svg)](https://react.dev/)
[![PostgreSQL Database](https://img.shields.io/badge/database-PostgreSQL-336791.svg)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An enterprise-grade, monorepo application designed for intelligent expense analysis. ReceiptGPT integrates OpenCV image preprocessing, Pytesseract Optical Character Recognition (OCR), and Google Gemini LLM multimodal parsing with high-performance FastAPI backends and a modern React 19 analytics dashboard.

---

## 🌟 Architecture & Data Pipeline

```mermaid
graph TD
    Client[React 19 Frontend Dashboard] -->|REST API / Multipart Data| Backend[FastAPI Async Server]
    Client -->|User Auth Context| Auth[Firebase / Dev Header Auth]

    subgraph Backend Intelligence Pipeline
        Backend -->|Raw Image Stream| OpenCV[OpenCV Preprocessor]
        OpenCV -->|Grayscale & Thresholding| OCR[Pytesseract OCR Engine]
        OCR -->|Extracted Text Data| Normalizer[Regex & Text Normalizer]
        Normalizer -->|Structured Prompt| LLM[Google Gemini LLM Engine]
        OpenCV -.->|Multimodal Fallback| LLM
        LLM -->|JSON Schema Analysis| DB[(PostgreSQL Database)]
    end

    Backend -->|Parsed Receipt Payload| Client
```

---

## ✨ Features

- **Multimodal AI Receipt Parsing**: Automatically extracts merchant name, date, itemized purchase breakdown, subtotal, tax, tip, total amount, and spending categories.
- **Image Enhancement Pipeline**: Uses OpenCV for adaptive thresholding, noise reduction, deskewing, and contrast maximization to ensure high OCR accuracy.
- **Resilient Fallback Mechanism**: Gracefully falls back to direct LLM vision processing if local OCR binaries are unavailable.
- **Interactive Analytics Dashboard**: Beautiful dark-mode interface with spending distribution breakdown (Recharts), category filtering, search, and historical purchase tracking.
- **PostgreSQL Repository Layer**: Production-ready data layer with connection pooling, transactional fallback safety, and auto-seeding.

---

## 📁 Repository Structure

```
.
├── .github/                  # CI/CD workflows and issue templates
├── backend/                  # Python FastAPI application & AI pipeline
│   ├── app/
│   │   ├── config.py         # Application settings & environment variables
│   │   ├── database.py       # PostgreSQL manager & repository layer
│   │   ├── main.py           # FastAPI entry point & API endpoints
│   │   ├── models.py         # Pydantic schema models
│   │   └── pipeline/         # Preprocessing, OCR, NLP, and Normalization logic
│   └── requirements.txt      # Python backend dependencies
├── frontend/                 # React 19 + TypeScript + Vite web application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # State & Authentication providers
│   │   ├── pages/            # Main views (Home, Dashboard, History, Upload)
│   │   ├── services/         # API abstraction & REST client
│   │   └── types/            # TypeScript interface definitions
│   └── vite.config.ts        # Vite build tool configuration
├── database/                 # SQL schemas and seed data scripts
├── docker-compose.yml        # Local PostgreSQL container service setup
└── package.json              # Monorepo root workspace configuration
```

---

## 🛠 Tech Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts |
| **Backend** | Python 3.10+, FastAPI, Pydantic, Uvicorn |
| **AI / Computer Vision** | OpenCV, Pytesseract, Google Gemini API (`google-genai`) |
| **Database & Infra** | PostgreSQL, Docker Compose, SQL scripts |
| **CI / Quality** | GitHub Actions, Prettier, TypeScript Compiler (`tsc`) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ and `npm`
- [Python](https://www.python.org/) 3.10+
- [Docker & Docker Compose](https://www.docker.com/) (Optional, for PostgreSQL)

---

### Step 1: Clone Repository

```bash
git clone https://github.com/sasidhar136/ReceiptGPT.git
cd ReceiptGPT
```

---

### Step 2: Configure Environment Variables

Create `.env` inside the `backend/` directory:

```env
# backend/.env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/receiptgpt
```

---

### Step 3: Launch PostgreSQL (Optional)

Start PostgreSQL database using Docker Compose:

```bash
docker-compose up -d
```

---

### Step 4: Run Backend & Frontend Development Servers

#### Option A: Quick Monorepo Launch

```bash
# Install frontend dependencies
npm install

# Start backend server
npm run dev:backend

# In a second terminal window, start frontend server:
npm run dev:frontend
```

#### Option B: Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 📚 API Specification

All protected endpoints accept Bearer standard authorization headers (`Authorization: Bearer <token>`).

| Method | Endpoint | Description | Payload / Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/auth/profile` | Retrieve active user profile | Bearer Token Header |
| **POST** | `/api/receipts/analyze` | Process receipt image & extract structured analytics | `multipart/form-data` with `receipt` file |
| **POST** | `/api/receipts/demo` | Trigger mock demo receipt analysis | `{ "fileName": "string" }` |
| **GET** | `/api/receipts` | Retrieve user receipt history | — |
| **DELETE** | `/api/receipts` | Delete receipt entry by ID | Query Param: `?id=<receipt_id>` |

---

## 🧪 Code Quality & Verification

```bash
# Check code formatting across monorepo
npm run format:check

# Format files using Prettier
npm run format

# Production compile verification of frontend
npm run build:frontend
```

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
