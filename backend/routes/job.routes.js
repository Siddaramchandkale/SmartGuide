import express from "express";
import {
  getAllJobs,
  getJobById,
  getJobStats,
  getSalaryByTechStack,
  createJob,
  updateJob,
  deleteJob,
  getSalaryTrends,
  getCategoryTrends,
  getMarketTrends,
  fetchLatestLinkedInJobs,
  fetchLatestSalaryTrends,
  getMarketAnalysis,
  getUserCareerInsights,
  getGeminiSalaryAnalysis,
  compareTechStackSalaries,
  getSalaryForecastController,
  updateGeminiSalaryTrends,
} from "../controllers/job.controller.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getAllJobs);
router.get("/stats/overview", getJobStats);
router.get("/stats/techstack", getSalaryByTechStack);
router.get("/trends/market/overview", getMarketTrends);
router.get("/trends/category/:category", getCategoryTrends);
router.get("/trends/:jobTitle", getSalaryTrends);
router.get("/market-analysis", getMarketAnalysis);
router.get("/:id", getJobById);

// Gemini AI salary analysis routes (Public)
router.post("/gemini-salary-analysis", getGeminiSalaryAnalysis);
router.post("/compare-salaries", compareTechStackSalaries);
router.post("/salary-forecast", getSalaryForecastController);

// Protected routes
router.post("/career-insights", protect, getUserCareerInsights);

// Admin routes
router.post("/", protect, authorize("admin"), createJob);
router.put("/:id", protect, authorize("admin"), updateJob);
router.delete("/:id", protect, authorize("admin"), deleteJob);
router.post(
  "/fetch-linkedin",
  protect,
  authorize("admin"),
  fetchLatestLinkedInJobs
);
router.post(
  "/fetch-salary-trends",
  protect,
  authorize("admin"),
  fetchLatestSalaryTrends
);
router.post(
  "/update-gemini-trends",
  protect,
  authorize("admin"),
  updateGeminiSalaryTrends
);

export default router;
