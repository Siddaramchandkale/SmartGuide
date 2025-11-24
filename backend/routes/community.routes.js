import express from "express";
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addResponse,
  updateResponse,
  deleteResponse,
  upvotePost,
  upvoteResponse,
  acceptResponse,
  getMyPosts,
} from "../controllers/community.controller.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getAllPosts);

// Protected routes
router.post("/", protect, createPost);
router.get("/my-posts", protect, getMyPosts);
router.get("/:id", optionalAuth, getPostById);
router.put("/:id", protect, updatePost);
router.delete("/:id", protect, deletePost);

// Response routes
router.post("/:id/responses", protect, addResponse);
router.put("/:id/responses/:responseId", protect, updateResponse);
router.delete("/:id/responses/:responseId", protect, deleteResponse);

// Upvote routes
router.post("/:id/upvote", protect, upvotePost);
router.post("/:id/responses/:responseId/upvote", protect, upvoteResponse);

// Accept response
router.post("/:id/responses/:responseId/accept", protect, acceptResponse);

export default router;
