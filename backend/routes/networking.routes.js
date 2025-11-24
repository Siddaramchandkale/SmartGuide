import express from "express";
import {
  generateNetworkingPlan,
  getSavedPlans,
} from "../controllers/networking.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All routes are protected (require authentication)
router.use(protect);

// Generate networking strategy
router.post("/generate", generateNetworkingPlan);

// Get saved plans (future feature)
router.get("/saved", getSavedPlans);

export default router;
