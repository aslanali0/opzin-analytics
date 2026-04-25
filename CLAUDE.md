# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

opzin-analytics is a sales analytics platform with three services:
- **analytics-backend** — Spring Boot REST API, PostgreSQL for main data
- **analytics-frontend** — React + TypeScript + Vite + Tailwind CSS
- **sentiment-analysis** — FastAPI + Ollama (llama3.2:1b) for AI sentiment analysis, MongoDB for results

## Commands

### Run everything (Docker)
```bash
docker compose up --build
```
Services: frontend → `localhost:3000`, backend → `localhost:8080`, sentiment → `localhost:8000`, Mongo Express → `localhost:8081`

### analytics-backend (Spring Boot / Maven)
```bash
cd analytics-backend
./mvnw spring-boot:run         # run locally (requires postgres on localhost:5432)
./mvnw test                    # run all tests
./mvnw test -Dtest=ClassName   # run a single test class
```
The backend expects PostgreSQL at `db:5432` by default; override via `SPRING_DATASOURCE_URL`.

### analytics-frontend (Vite / React)
```bash
cd analytics-frontend
npm install
npm run dev      # dev server at localhost:5173
npm run build    # type-check + production build
npm run lint     # ESLint
```
API calls go to `http://localhost:8080` (hardcoded in `src/api/client.ts`).

### sentiment-analysis (FastAPI / Python)
```bash
cd sentiment-analysis
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload      # dev server at localhost:8000
```
Requires Ollama running locally with `llama3.2:1b` pulled. Override model in `app/config.py` (`OLLAMA_MODEL`). MongoDB defaults to `localhost:27017` with `admin/strongestpw`.

## Architecture

### Request & Data Flow
1. **Sale creation**: `POST /api/sales` → `OrderManager.processOrder()` → validates stock, creates `Sale`, generates a one-time `ReviewToken`, returns a review link.
2. **Review submission**: `POST /api/sales/review` (public, token-gated) → `OrderManager.submitReview()` → validates token, persists `Review` on the `Sale`, then fire-and-forgets to sentiment service.
3. **Sentiment analysis**: `SentimentService` calls `SentimentClient` (Spring WebClient, non-blocking reactive) → FastAPI `/api/v1/analyze` → Ollama → result saved to MongoDB. Failure is logged and swallowed; it does not affect the review response.

### Backend Service Layers
- **`controller/`** — thin REST controllers, delegate everything to facades
- **`service/facade/`** — `AuthManager` (auth), `OrderManager` (sales + reviews): orchestrate multiple services per use case
- **`service/crud/`** — single-entity services (ProductService, CustomerService, etc.)
- **`service/factory/`** — object construction (UserFactory, OrderFactory)
- **`service/security/`** — JWT filter + token generation
- **`service/sentiment/`** — `SentimentClient` (WebClient wrapper) + `SentimentService` (async trigger)

### Frontend Structure
- **`src/api/`** — Axios client + typed API functions (`auth.api.ts`, `sales.api.ts`)
- **`src/features/`** — feature-scoped components and context (`AuthContext`, form components)
- **`src/pages/`** — route-level page components
- **`src/types/`** — shared TypeScript types
- Auth token is stored in `localStorage` under the key `"token"` and attached by the Axios request interceptor.

### Security
- JWT stateless auth; `/api/auth/**` and `/api/sales/review/**` are public; everything else requires a Bearer token.
- CORS allows `localhost:3000` and `localhost:5173`.
- The `ai.sentiment.service.url` Spring property (default `http://localhost:8000/api/v1`) controls where sentiment calls go; set via env var `AI_SENTIMENT_SERVICE_URL` in Docker.

### Data Stores
- **PostgreSQL** — all relational data: `users`, `products`, `customers`, `sales`, `reviews`, `review_tokens`. DDL managed by Hibernate (`spring.jpa.hibernate.ddl-auto=update`).
- **MongoDB** — sentiment analysis results only (written by the Python service directly).
