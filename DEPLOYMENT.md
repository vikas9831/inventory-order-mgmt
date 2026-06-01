# Deployment Guide — GitHub, Docker Hub, Vercel

Follow these steps in order. You will end up with **4 links** for your assessment.

| Deliverable | What you get |
|-------------|--------------|
| GitHub Repository | `https://github.com/YOUR_USERNAME/inventory-order-mgmt` |
| Backend Docker Hub Image | `https://hub.docker.com/r/YOUR_DOCKERHUB_USER/inventory-backend` |
| Frontend Hosted URL | `https://your-frontend.vercel.app` |
| Backend API Hosted URL | `https://your-backend.vercel.app` |

---

## Before you start

Create free accounts (if you do not have them):

1. [GitHub](https://github.com)
2. [Docker Hub](https://hub.docker.com)
3. [Vercel](https://vercel.com) — sign in with GitHub
4. [Neon](https://neon.tech) — free PostgreSQL (Vercel does not host Postgres for this stack)

Install locally:

- [Git](https://git-scm.com/downloads)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for Docker Hub image only)
- [Node.js](https://nodejs.org/) (optional, for local frontend build test)

---

## Part 1 — Push code to GitHub

### Step 1.1 — Create a GitHub repository

1. Go to https://github.com/new
2. Repository name: `inventory-order-mgmt` (or any name)
3. Visibility: **Public** (easier for assessors)
4. Do **not** add README, .gitignore, or license (you already have them)
5. Click **Create repository**

### Step 1.2 — Push your project

Open PowerShell in your project folder:

```powershell
cd "c:\Users\Lenovo\Desktop\Inventory&orderMngt"

git init
git add .
git commit -m "Initial commit: Inventory and Order Management System"

git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/inventory-order-mgmt.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

**Your GitHub link (submit this):**

```
https://github.com/YOUR_USERNAME/inventory-order-mgmt
```

---

## Part 2 — PostgreSQL database (required for backend)

Vercel hosts the API but **not** a full PostgreSQL server. Use Neon (free).

### Step 2.1 — Create a Neon database

1. Go to https://console.neon.tech → **New Project**
2. Name: `inventory-db`
3. Copy the **connection string** (starts with `postgresql://...`)
4. It may look like:
   ```
   postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

Keep this string safe — you will use it as `DATABASE_URL`.

---

## Part 3 — Deploy backend on Vercel

### Step 3.1 — New Vercel project (backend)

1. Go to https://vercel.com/dashboard
2. Click **Add New…** → **Project**
3. **Import** your GitHub repo `inventory-order-mgmt`
4. Configure:
   - **Project Name:** `inventory-api` (or similar)
   - **Root Directory:** click **Edit** → set to `backend`
   - **Framework Preset:** should detect **FastAPI** (or Other)
   - **Build Command:** (leave default or use)
     ```
     pip install -r requirements.txt && alembic upgrade head
     ```
   - **Output Directory:** leave empty (API, not static site)

### Step 3.2 — Environment variables (backend)

In **Environment Variables**, add:

| Name | Value |
|------|--------|
| `DATABASE_URL` | Your Neon connection string |
| `CORS_ORIGINS` | `https://your-frontend.vercel.app` (update after frontend deploy; for first deploy use `*` temporarily or your guessed frontend URL) |
| `DEBUG` | `false` |

Use **Production** environment for all.

### Step 3.3 — Deploy

1. Click **Deploy**
2. Wait until status is **Ready**
3. Open the deployment URL, e.g. `https://inventory-api-xxxxx.vercel.app`

### Step 3.4 — Verify backend

Test in browser:

- Health: `https://YOUR-BACKEND.vercel.app/api/v1/health`
- Docs: `https://YOUR-BACKEND.vercel.app/docs`

You should see JSON `{"status":"healthy",...}` and Swagger UI.

**Your Backend API link (submit this):**

```
https://YOUR-BACKEND.vercel.app
```

(Optional: also submit `https://YOUR-BACKEND.vercel.app/docs` as proof.)

### Step 3.5 — Update CORS after frontend is live

Once you have the frontend URL, go back to the **backend** Vercel project → **Settings** → **Environment Variables** → set:

```
CORS_ORIGINS=https://your-actual-frontend.vercel.app
```

Redeploy (Deployments → … → Redeploy).

---

## Part 4 — Deploy frontend on Vercel

### Step 4.1 — Second Vercel project (same repo)

1. Vercel Dashboard → **Add New…** → **Project**
2. Import the **same** GitHub repository again
3. Configure:
   - **Project Name:** `inventory-frontend`
   - **Root Directory:** `frontend`
   - **Framework Preset:** **Vite**
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### Step 4.2 — Environment variables (frontend)

| Name | Value |
|------|--------|
| `VITE_API_URL` | `https://YOUR-BACKEND.vercel.app` (no trailing slash) |

Example:

```
VITE_API_URL=https://inventory-api-xxxxx.vercel.app
```

### Step 4.3 — Deploy

1. Click **Deploy**
2. When ready, open `https://inventory-frontend-xxxxx.vercel.app`

### Step 4.4 — Verify frontend

1. Open the frontend URL
2. Go to **Products** / **Customers** — data should load from the API
3. If you see errors, check browser **Network** tab and confirm `VITE_API_URL` is correct

**Your Frontend link (submit this):**

```
https://YOUR-FRONTEND.vercel.app
```

### Step 4.5 — Seed sample data (optional)

From your PC (with `DATABASE_URL` set to Neon):

```powershell
cd "c:\Users\Lenovo\Desktop\Inventory&orderMngt\backend"
$env:DATABASE_URL="postgresql://..."   # your Neon URL
pip install -r requirements.txt
python -m scripts.seed
```

Or use Neon SQL editor to insert test rows manually.

---

## Part 5 — Docker Hub image (backend)

Assessments often require a **Docker Hub link** even when hosting on Vercel. Build and push the backend image once.

### Step 5.1 — Docker Hub account and repository

1. Sign up at https://hub.docker.com
2. Create repository: **Create Repository**
   - Name: `inventory-backend`
   - Visibility: **Public**

### Step 5.2 — Build and push (PowerShell)

Start **Docker Desktop**, then:

```powershell
cd "c:\Users\Lenovo\Desktop\Inventory&orderMngt\backend"

docker login

docker build -t YOUR_DOCKERHUB_USER/inventory-backend:latest .

docker push YOUR_DOCKERHUB_USER/inventory-backend:latest
```

Replace `YOUR_DOCKERHUB_USER` with your Docker Hub username.

### Step 5.3 — Optional frontend image

```powershell
cd "c:\Users\Lenovo\Desktop\Inventory&orderMngt\frontend"
docker build -t YOUR_DOCKERHUB_USER/inventory-frontend:latest .
docker push YOUR_DOCKERHUB_USER/inventory-frontend:latest
```

**Your Backend Docker Hub link (submit this):**

```
https://hub.docker.com/r/YOUR_DOCKERHUB_USER/inventory-backend
```

Or the pull command:

```
docker pull YOUR_DOCKERHUB_USER/inventory-backend:latest
```

---

## Part 6 — Final checklist for submission

| Field | Example |
|-------|---------|
| **GitHub Repository** | `https://github.com/johndoe/inventory-order-mgmt` |
| **Backend Docker Hub Image** | `https://hub.docker.com/r/johndoe/inventory-backend` |
| **Frontend Hosted URL** | `https://inventory-frontend.vercel.app` |
| **Backend API Hosted URL** | `https://inventory-api.vercel.app` |

Quick tests before submit:

- [ ] `GET {backend}/api/v1/health` returns healthy
- [ ] `{backend}/docs` loads
- [ ] Frontend dashboard loads without CORS errors
- [ ] Create a product and customer on the live site
- [ ] Create an order — stock decreases
- [ ] Order with quantity > stock returns an error

---

## Troubleshooting

### CORS error in browser

- Backend `CORS_ORIGINS` must exactly match frontend URL (no trailing slash).
- Redeploy backend after changing env vars.

### Frontend shows empty / failed fetch

- `VITE_API_URL` must be set **before** build on Vercel.
- After changing it: **Redeploy** frontend (env vars are baked in at build time).

### Backend 500 / database errors

- Check `DATABASE_URL` includes `?sslmode=require` for Neon.
- Confirm `alembic upgrade head` ran (see Vercel build logs).
- Open Neon dashboard → verify tables exist.

### Vercel backend build fails

- Root Directory must be `backend`.
- Ensure `requirements.txt` is in `backend/`.
- Check build logs for missing `DATABASE_URL` during migration.

### Docker `docker` not recognized

- Install Docker Desktop and restart PowerShell.

### Folder path with `&` on Windows

- Use quoted paths: `cd "c:\Users\Lenovo\Desktop\Inventory&orderMngt"`
- Or rename folder to `Inventory-orderMngt` to avoid npm issues.

---

## Why two Vercel projects?

One repo, two deployments:

| Project | Root folder | Purpose |
|---------|-------------|---------|
| `inventory-api` | `backend/` | FastAPI + Neon PostgreSQL |
| `inventory-frontend` | `frontend/` | React static site |

This matches production practice: separate API and UI deployments with independent env vars and redeploys.
