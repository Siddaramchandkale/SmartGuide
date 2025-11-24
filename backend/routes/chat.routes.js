import express from "express";
import {
  getChatHistories,
  getChatById,
  createChat,
  sendMessage,
  updateChat,
  deleteChat,
  togglePin,
  clearMessages,
} from "../controllers/chat.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getChatHistories);
router.get("/:id", protect, getChatById);
router.post("/", protect, createChat);
router.post("/:id/message", protect, sendMessage);
router.put("/:id", protect, updateChat);
router.delete("/:id", protect, deleteChat);
router.patch("/:id/pin", protect, togglePin);
router.delete("/:id/messages", protect, clearMessages);

export default router;
