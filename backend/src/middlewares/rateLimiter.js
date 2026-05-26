import rateLimit from "express-rate-limit";
import response from "../utils/response.js";

// Global general API rate limiter: max 100 requests per 15 minutes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    return response.error(
      res,
      "Too many requests from this IP. Please try again after 15 minutes.",
      429
    );
  },
});

// Stricter limiter for auth/login endpoints: max 5 requests per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15, // Limit each IP to 15 login/register attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(
      res,
      "Too many authentication attempts. Please try again after 15 minutes.",
      429
    );
  },
});

// Stricter limiter for image uploads to prevent server overloading: max 10 uploads per hour
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // Limit each IP to 30 image uploads per hour
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(
      res,
      "Upload limit exceeded. You can upload up to 30 images per hour.",
      429
    );
  },
});
