# SharePastes - Next.js

A simple paste‑sharing application built with **Next.js App Router** and **Redis**.  
Users can create text pastes with optional expiry (TTL) and view limits, then share a unique link to view them.

---

## 🚀 Run Locally

### Prerequisites

- Node.js (>= 18)
- Redis server running locally or accessible via `REDIS_URL`

### Steps

1. Clone the repository:

   ```bash
   git clone https://github.com/badalChhipa19/sharepastes-next.git
   cd sharepastes-next
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Next.js dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` [(localhost in Bing)](https://www.bing.com/search?q="http%3A%2F%2Flocalhost%3A3000%2F") in your browser.

---

## 🗄️ Persistence Layer

- **Redis** stores all pastes.
- Each paste includes:
  - `content` (text body)
  - `ttl_seconds` (optional expiry in seconds)
  - `max_views` (optional view limit)
  - `views_used` (counter)
  - `created_at` (timestamp, deterministic for testing)
- Redis keys use `EX` for TTL and are updated on each view.
- When a paste expires (time or views), it is deleted and API returns `404` or `410`.

---

## ⚙️ API Endpoints

- `POST /api/pastes` → Create a new paste
- `GET /api/pastes/:id` → Retrieve a paste by ID (enforces TTL and view limits)
- `GET /api/healthz` → Health check (verifies Redis connectivity)

### Deterministic Expiry Testing

When `TEST_MODE=1` is set in environment variables, you can override the current time with a header:

```
x-test-now-ms: <timestamp in ms>
```

This makes expiry logic reproducible in tests.

---

## 🎨 UI

- **Create Paste Page (`/`)**: Form to submit paste content, TTL, and max views.
- **View Paste Page (`/p/:id`)**: Displays paste content, remaining views, and expiry info.
- **404 Page**: Shown for invalid frontend routes (Next.js provides a default, or you can customize via `src/app/not-found.js`).

---

## 📌 Deployment Note

This project is designed for **Vercel**:

- API routes (`/api/...`) run as serverless functions.
- Pages (`/`, `/p/[id]`) are rendered by Next.js.
- Environment variables required:
  - `REDIS_URL` → Redis connection string
  - `TEST_MODE` → `1` for deterministic testing

---

## 📝 Design Decisions

- **Next.js App Router**: File‑based routing replaces Express; no manual route wiring needed.
- **Relative API calls**: Frontend uses `fetch("/api/...")` so it works seamlessly in local and hosted environments.
- **Deterministic expiry**: Added `x-test-now-ms` header support for reproducible tests.
- **Health check**: `/api/healthz` endpoint ensures Redis and serverless functions are healthy.

