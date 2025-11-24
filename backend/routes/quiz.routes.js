import express from "express";
import {
  submitQuiz,
  getQuizHistory,
  startQuiz,
} from "../controllers/quiz.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Start a new quiz with AI-generated questions
router.post("/start", protect, startQuiz);

// Get user's quiz history
router.get("/history", protect, getQuizHistory);

// Submit quiz answers
router.post("/:id/submit", protect, submitQuiz);

export default router;
