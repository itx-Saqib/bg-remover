import express from "express";
import {
  register,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import { sanitize } from "../middlewares/sanitize.js";

const router = express.Router();

// Apply input sanitization to all auth routes
router.use(sanitize);

// Auth endpoints
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

export default router;
