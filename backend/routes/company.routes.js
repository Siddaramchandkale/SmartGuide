import express from "express";
import {
  analyzeCompany,
  getSavedAnalyses,
} from "../controllers/company.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Analyze a company
router.post("/analyze", protect, analyzeCompany);

// Get saved analyses (future feature)
router.get("/saved", protect, getSavedAnalyses);

export default router;
