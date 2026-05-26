/**
 * Central HTTP client for the Express backend
 */

// If we deploy to a separate domain, we can configure this. 
// With Vite proxy, "/api" routes directly to localhost:5000 in development.
const BASE_URL = ""; 

export class ApiError extends Error {
  statusCode: number;
  errors?: any;

  constructor(message: string, statusCode: number, errors?: any) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  
  // Set credentials include to send and receive HttpOnly cookies
  const defaultOptions: RequestInit = {
    credentials: "include",
    ...options,
  };

  // Add default headers if body is JSON (multipart handles its own boundaries)
  const isMultipart = options.body instanceof FormData;
  const isBinary = options.body instanceof Blob || options.body instanceof File;
  
  const headers = new Headers(options.headers || {});

  const token = typeof localStorage !== "undefined" ? localStorage.getItem("authToken") : null;
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  if (!isMultipart && !isBinary && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  defaultOptions.headers = headers;

  try {
    const res = await fetch(url, defaultOptions);

    let data: any = null;
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    }

    if (!res.ok) {
      const errorMessage = data?.message || `API error: ${res.statusText}`;
      throw new ApiError(errorMessage, res.status, data?.errors);
    }

    // Standard backend wraps data in a `{ success: true, message, data }` payload
    return (data?.data ?? data) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : "Network error.", 500);
  }
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: "GET" }),
    
  post: <T>(endpoint: string, body?: any, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body instanceof FormData || body instanceof Blob || body instanceof File 
        ? body 
        : JSON.stringify(body),
    }),
    
  patch: <T>(endpoint: string, body?: any, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
    
  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};
export default api;
