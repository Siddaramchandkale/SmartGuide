import express from "express";
import {
  getResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  generateSummary,
  getCoverLetters,
  createCoverLetter,
  generateCoverLetter,
} from "../controllers/resume.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Resume routes
router.get("/", protect, getResumes);
router.get("/:id", protect, getResumeById);
router.post("/", protect, createResume);
router.put("/:id", protect, updateResume);
router.delete("/:id", protect, deleteResume);
router.post("/generate-summary", protect, generateSummary);

// Cover letter routes
router.get("/cover-letters", protect, getCoverLetters);
router.post("/cover-letters", protect, createCoverLetter);
router.post("/cover-letters/generate", protect, generateCoverLetter);

export default router;
