import express from "express";
import { getAllPayments, approvePayment, rejectPayment } from "../controllers/adminController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();

// Apply global middlewares - Admin strictly protected
router.use(sanitize);
router.use(protect);
router.use(authorize(ROLES.ADMIN));

// Admin payment management endpoints
router.get("/", getAllPayments);
router.post("/:id/approve", approvePayment);
router.post("/:id/reject", rejectPayment);

export default router;
