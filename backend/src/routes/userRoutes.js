import express from "express";
import { getProfile, updateProfile, getDashboardStats } from "../controllers/userController.js";
import { protect } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";

const router = express.Router();

// Apply sanitization and authentication protection to all user routes
router.use(sanitize);
router.use(protect);

router.get("/profile", getProfile);
router.get("/dashboard-stats", getDashboardStats);
router.patch("/update", updateProfile);

export default router;
