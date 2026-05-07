# opzin-analytics

A sales analytics platform with AI-powered sentiment analysis on customer reviews. Built with Spring Boot, React, and a local Ollama LLM — runs entirely on your own infrastructure.

## Screenshots

**Dashboard**
![Dashboard](assets/dashboardv2.png)

**Sales**
![Sales](assets/salesv2.png)

**Sale Details**
![Sale Details](assets/sale_details.png)

**Submit Review**
![Submit Review](assets/submit_review.png)

**Insights**
![Insights](assets/insightsv2.png)

**Customers**
![Customers](assets/customers.png)

**Restock**
![Restock](assets/restock.png)

**Admin Panel**
![Admin Panel 1](assets/admin_panel_1.png)
![Admin Panel 2](assets/admin_panel_2.png)

## Features

- **Sales management** — create sales, track customers and products, paginate and search
- **One-time review links** — each sale generates a token-gated URL sent to the customer
- **AI sentiment analysis** — reviews are analyzed asynchronously by a local LLM (no external API calls)
- **Insights dashboard** — sentiment trends per product and per sale
- **JWT auth** — stateless, token-based authentication throughout

## Architecture

```
React Frontend (Vite + TypeScript)
        │  REST + Bearer JWT
        ▼
Spring Boot API ──── PostgreSQL  (users, customers, products, sales, reviews, tokens)
        │  async / fire-and-forget (WebFlux)
        ▼
FastAPI Sentiment Service ──── MongoDB  (sentiment results)
        │
        ▼
   Ollama  (llama3.2:1b — runs on host machine)
```

**Review flow:** creating a sale generates a one-time token link → customer submits a review via that link → Spring asynchronously calls the sentiment service → Ollama analyzes the text → result is stored in MongoDB and surfaced on the Insights page. Sentiment failure is logged and swallowed; it never affects the review response.

## Tech Stack

| Layer        | Tech                                             |
| ------------ | ------------------------------------------------ |
| Frontend     | React 19, TypeScript, Vite, Tailwind CSS v4      |
| Backend      | Spring Boot 4, Java 21, Spring Security, WebFlux, Gradle |
| AI Service   | FastAPI, Python, Pydantic Settings               |
| AI Model     | Ollama — `llama3.2:1b` (runs locally on host)    |
| Primary DB   | PostgreSQL 18                                    |
| Sentiment DB | MongoDB                                          |
| Migrations   | Flyway                                           |

## Prerequisites

- **Docker & Docker Compose**
- **[Ollama](https://ollama.com)** running on the host with the model pulled:

```bash
ollama pull llama3.2:1b
ollama serve        # must be running before docker compose up
```

## Getting Started

```bash
# 1. Clone
git clone https://github.com/aslanali0/opzin-analytics.git
cd opzin-analytics

# 2. Configure
cp .env.example .env
# Edit .env and set strong values for POSTGRES_PASSWORD, MONGO_ROOT_PASSWORD, and JWT_SECRET
# JWT_SECRET must be a 32-byte hex string — generate one with:
#   openssl rand -hex 32

# 3. Start all services
docker compose up --build
```

| Service           | URL                     |
| ----------------- | ----------------------- |
| Frontend          | http://localhost:3000   |
| Backend API       | http://localhost:8080   |
| Sentiment Service | http://localhost:8000   |
| Mongo Express     | http://localhost:8081   |

Register an account at the frontend to get started.

## API Overview

All endpoints except `/api/auth/**` and `/api/sales/review/**` require a `Bearer` token.

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/sales?page=0&size=8&search=
POST   /api/sales
GET    /api/sales/stats
GET    /api/sales/:id
POST   /api/sales/review          (public — token-gated)

GET    /api/sentiments
GET    /api/sentiments/sale/:id
GET    /api/sentiments/product/:id

GET    /api/products
GET    /api/customers
```

## Development

### Backend (Spring Boot)

```bash
cd analytics-backend
./gradlew bootRun         # requires PostgreSQL on localhost:5432
./gradlew test            # run all tests
```

### Frontend (Vite)

```bash
cd analytics-frontend
npm install
npm run dev       # dev server at localhost:5173
npm run build     # type-check + production build
npm run lint
```

### Sentiment Service (FastAPI)

```bash
cd sentiment-analysis
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload    # requires Ollama running locally
```

## Project Structure

```
opzin-analytics/
├── analytics-backend/       # Spring Boot API
│   └── src/main/java/
│       └── .../
│           ├── controller/       # thin REST layer
│           ├── service/
│           │   ├── facade/       # AuthManager, OrderManager
│           │   ├── crud/         # per-entity services
│           │   ├── factory/      # object construction
│           │   ├── security/     # JWT filter + token generation
│           │   └── sentiment/    # async WebClient wrapper
│           └── config/
├── analytics-frontend/      # React + Vite
│   └── src/
│       ├── api/              # Axios client + typed API functions
│       ├── features/         # feature-scoped components + context
│       ├── pages/            # route-level pages
│       └── types/
└── sentiment-analysis/      # FastAPI + Ollama
    └── app/
        ├── api/              # routes
        ├── core/             # analyzer logic
        ├── db/               # MongoDB repository
        └── models/           # Pydantic schemas
```
