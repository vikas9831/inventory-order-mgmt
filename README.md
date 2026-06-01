# Inventory & Order Management System

Production-ready full-stack application for managing **products**, **customers**, **orders**, and **inventory** with automatic stock validation and reduction.

## Features

| Requirement | Implementation |
|-------------|----------------|
| Unique product SKUs | DB unique constraint + service validation |
| Unique customer emails | DB unique constraint + normalized lowercase email |
| Inventory validation | Row-level locking (`SELECT FOR UPDATE`) before order creation |
| Auto stock reduction | Atomic transaction on order placement |
| Insufficient stock blocked | `400` with clear error message |
| PostgreSQL | SQLAlchemy 2 + Alembic migrations |
| Docker | Multi-service Compose stack |
| Env-based config | No hardcoded credentials |

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy 2, Alembic, Pydantic v2
- **Frontend:** React 18, Vite, React Router
- **Database:** PostgreSQL 16
- **Deploy:** Docker, Render/Railway (API), Vercel/Netlify (UI)

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── api/v1/          # REST routes
│   │   ├── core/            # Exceptions
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic DTOs
│   │   ├── services/        # Business logic
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── alembic/             # Migrations
│   ├── scripts/seed.py
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── hooks/
│   └── Dockerfile
└── docker-compose.yml
```

## Quick Start (Docker)

1. Copy environment file:
   ```bash
   cp .env.example .env
   ```

2. Start all services:
   ```bash
   docker compose up --build -d
   ```

3. (Optional) Seed sample data:
   ```bash
   docker compose --profile seed run --rm seed
   ```

4. Open the app:
   - **Frontend:** http://localhost
   - **API docs:** http://localhost:8000/docs
   - **Health:** http://localhost:8000/api/v1/health

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Start PostgreSQL and set DATABASE_URL in .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
python -m scripts.seed
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000 for direct API calls
npm run dev
```

Visit http://localhost:5173

> **Note (Windows):** If the project folder path contains `&`, use `node ./node_modules/vite/bin/vite.js` for npm scripts (already configured in `package.json`).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| GET/POST | `/api/v1/products` | List / create products |
| GET/PATCH/DELETE | `/api/v1/products/{id}` | Product CRUD |
| GET/POST | `/api/v1/customers` | List / create customers |
| GET/PATCH/DELETE | `/api/v1/customers/{id}` | Customer CRUD |
| GET/POST | `/api/v1/orders` | List / create orders |

### Create Order Example

```json
POST /api/v1/orders
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 }
  ],
  "notes": "Rush delivery"
}
```

Returns `400` if stock is insufficient.

## Deployment Guide

### 1. GitHub Repository

```bash
git init
git add .
git commit -m "Initial commit: Inventory & Order Management System"
git remote add origin https://github.com/YOUR_USERNAME/inventory-order-mgmt.git
git push -u origin main
```

### 2. Docker Hub Image

```bash
docker build -t YOUR_DOCKERHUB_USER/inventory-backend:latest ./backend
docker build -t YOUR_DOCKERHUB_USER/inventory-frontend:latest ./frontend
docker push YOUR_DOCKERHUB_USER/inventory-backend:latest
docker push YOUR_DOCKERHUB_USER/inventory-frontend:latest
```

### 3. Backend (Render / Railway)

1. Create a **PostgreSQL** database (Render PostgreSQL, Supabase, or Neon).
2. Deploy the backend service from `./backend`:
   - **Build:** `pip install -r requirements.txt`
   - **Start:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set environment variables:
   - `DATABASE_URL` — PostgreSQL connection string
   - `CORS_ORIGINS` — your frontend URL (e.g. `https://your-app.vercel.app`)

### 4. Frontend (Vercel / Netlify)

1. Root directory: `frontend`
2. Build: `npm run build`
3. Output: `dist`
4. Environment variable:
   - `VITE_API_URL=https://your-api.onrender.com`

### 5. Submission Checklist

- [ ] GitHub repository URL
- [ ] Docker Hub image link(s)
- [ ] Live backend URL (`/docs`, `/api/v1/health`)
- [ ] Live frontend URL

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `VITE_API_URL` | Backend URL for frontend (production) |
| `POSTGRES_*` | Used by Docker Compose for DB service |

## License

MIT
