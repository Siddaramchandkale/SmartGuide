import express from "express";
import {
  getAllNews,
  fetchLatestNews,
  saveNews,
  getSavedNews,
  fetchAndSaveLatestNews,
} from "../controllers/news.controller.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getAllNews);
router.post("/fetch", protect, authorize("admin"), fetchLatestNews);
router.post(
  "/fetch-latest",
  protect,
  authorize("admin"),
  fetchAndSaveLatestNews
);
router.post("/:id/save", protect, saveNews);
router.get("/saved", protect, getSavedNews);

export default router;
