# opzin-analytics

A sales analytics platform with AI-powered sentiment analysis on customer reviews.

## Architecture

Three services communicate over a shared Docker network:

```
React Frontend (Vite)
      │  REST + JWT
      ▼
Spring Boot API  ──── PostgreSQL  (sales, customers, products, reviews)
      │  async / fire-and-forget
      ▼
FastAPI Sentiment Service  ──── MongoDB  (sentiment results)
      │
      ▼
Ollama  (llama3.2:1b, runs on host)
```

**Review flow:** a sale generates a one-time token link → customer submits a review → Spring triggers a non-blocking call to the sentiment service → Ollama analyzes the text → result is stored in MongoDB and surfaced on the Insights page.

## Tech Stack

| Layer        | Tech                                             |
| ------------ | ------------------------------------------------ |
| Frontend     | React 19, TypeScript, Vite, Tailwind CSS v4      |
| Backend      | Spring Boot 4, Java 21, Spring Security, WebFlux |
| AI Service   | FastAPI, Python, Pydantic Settings               |
| AI Model     | Ollama — `llama3.2:1b` (runs locally on host)    |
| Primary DB   | PostgreSQL 18                                    |
| Sentiment DB | MongoDB                                          |

## Prerequisites

- Docker & Docker Compose
- [Ollama](https://ollama.com) running on the host with the model pulled:

```bash
ollama pull llama3.2:1b
ollama serve
```

## Running

```bash
cp .env.example .env
docker compose up --build
```

| Service           | URL                     |
| ----------------- | ----------------------- |
| Frontend          | <http://localhost:3000> |
| Backend API       | <http://localhost:8080> |
| Sentiment Service | <http://localhost:8000> |
| Mongo Express     | <http://localhost:8081> |

## API Overview

All endpoints except `/api/auth/**` and `/api/sales/review` require a `Bearer` token.

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/sales?page=0&size=8&search=
POST   /api/sales
GET    /api/sales/stats
GET    /api/sales/:id
POST   /api/sales/review

GET    /api/sentiments
GET    /api/sentiments/sale/:id
GET    /api/sentiments/product/:id

GET    /api/products
```
