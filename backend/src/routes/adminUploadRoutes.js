import express from "express";
import { getAllUploadHistory } from "../controllers/adminController.js";
import { protect, authorize } from "../middlewares/auth.js";
import { sanitize } from "../middlewares/sanitize.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();

router.use(sanitize);
router.use(protect);
router.use(authorize(ROLES.ADMIN));

router.get("/history", getAllUploadHistory);

export default router;
