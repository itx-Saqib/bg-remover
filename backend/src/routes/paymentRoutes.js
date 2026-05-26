import express from "express";
import { createPayment, getMyPayments } from "../controllers/paymentController.js";
import { protect } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

// Apply global middlewares
router.use(sanitize);
router.use(protect);

// Routes
router.post("/", upload.single("screenshot"), createPayment);
router.get("/", getMyPayments);

export default router;
