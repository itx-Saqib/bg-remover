import express from "express";
import { current, upgrade } from "../controllers/subscriptionController.js";
import { protect } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";

const router = express.Router();

router.use(sanitize);
router.use(protect);

router.get("/current", current);
router.post("/upgrade", upgrade);

export default router;
