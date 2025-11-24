import express from "express";
import {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
  toggleArchive,
  updateTask,
} from "../controllers/note.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getNotes);
router.get("/:id", protect, getNoteById);
router.post("/", protect, createNote);
router.put("/:id", protect, updateNote);
router.delete("/:id", protect, deleteNote);
router.patch("/:id/pin", protect, togglePin);
router.patch("/:id/archive", protect, toggleArchive);
router.patch("/:id/tasks/:taskId", protect, updateTask);

export default router;
