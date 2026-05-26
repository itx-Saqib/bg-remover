import express from "express";
import { getHistory, removeBg, clearHistory } from "../controllers/uploadController.js";
import { protect } from "../middlewares/auth.js";
import { uploadLimiter } from "../middlewares/rateLimiter.js";
import upload from "../middlewares/upload.js";
import { sanitize } from "../middlewares/sanitize.js";

const router = express.Router();

// Apply session authentication to all upload routes
router.use(protect);

// GET /api/upload/history (get user's background-removed images)
router.get("/history", sanitize, getHistory);

// DELETE /api/upload/history (clear user's background-removed images)
router.delete("/history", sanitize, clearHistory);

// POST /api/upload/remove-bg (accepts raw binary or multipart uploads)
router.post(
  "/remove-bg",
  uploadLimiter,
  express.raw({ type: "image/*", limit: "15mb" }), // Captures direct binary stream
  upload.single("image"), // Captures multipart/form-data
  removeBg
);

export default router;
