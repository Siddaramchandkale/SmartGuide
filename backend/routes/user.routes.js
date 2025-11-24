import express from "express";
import {
  getUserProfile,
  updateUserProfile,
  getUserStats,
} from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.get("/stats", protect, getUserStats);

export default router;
