/**
 * Frontend API layer — all HTTP calls go through the shared client.
 * Base URL: VITE_API_URL (falls back to VITE_BACKEND_URL).
 */
export { api, ApiError, default } from "@/lib/api";
