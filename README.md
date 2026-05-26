# SnapCut AI

Production-grade monorepo for the SnapCut AI background removal SaaS.

## Structure

```
SnapCut-AI/          (repo root — rename from clear-frame-lab if needed)
├── frontend/        React + TanStack Start + Vite UI
├── backend/         Express API (MVC)
├── .env.example     Environment template
├── .gitignore
└── README.md
```

### Backend (MVC)

```
backend/src/
├── config/          Database, Cloudinary, constants
├── controllers/     Route handlers
├── models/          Mongoose schemas
├── routes/          API routes
├── services/        Business logic
├── middlewares/     Auth, errors, rate limits, upload
├── utils/           Helpers
├── jobs/            Cron jobs
├── app.js           Express app
└── server.js        Entry point
```

## Quick start

1. Copy environment files:

   ```bash
   cp .env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

2. Fill in secrets in `backend/.env` (never commit `.env`).

3. Install dependencies:

   ```bash
   npm run install:all
   ```

4. Run backend (port 5000):

   ```bash
   npm run dev:backend
   ```

5. Run frontend (port 5173, proxies `/api` → backend):

   ```bash
   npm run dev:frontend
   ```

## Security

- All API keys, DB URLs, JWT secrets, and email credentials live in `.env` only.
- `.env` is gitignored — use `.env.example` as a safe template.
- Do not hardcode phone numbers, tokens, or personal data in source files.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:frontend` | Start Vite dev server |
| `npm run dev:backend` | Start Express API |
| `npm run build` | Production frontend build |
| `npm run install:all` | Install frontend + backend deps |
