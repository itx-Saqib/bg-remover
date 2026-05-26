import express from "express";
import { getCredits } from "../controllers/creditsController.js";
import { protect } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";

const router = express.Router();

router.use(sanitize);
router.use(protect);

router.get("/", getCredits);

export default router;
