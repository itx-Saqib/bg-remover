# Monorepo migration notes

The project was refactored to:

```
├── frontend/     UI (Vite + TanStack Start)
├── backend/      Express MVC API
├── .env.example
└── README.md
```

## If you still see `src/` at repo root

A duplicate `src/` folder may remain if the IDE locked files during migration. **Use `frontend/src/` as the canonical source.** You can safely delete the root `src/` and `public/` folders after closing the editor.

## Environment setup

1. `cp backend/.env.example backend/.env`
2. `cp frontend/.env.example frontend/.env`
3. Set `VITE_JAZZCASH_ACCOUNT_NUMBER` in `frontend/.env` (never hardcode in source).
4. Set all secrets in `backend/.env` only.

## Run commands (from repo root)

```bash
npm run dev:backend
npm run dev:frontend
```
