import dotenv from "dotenv";

// Load environment variables FIRST before any other imports
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/database.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { serve } from "inngest/express";
import { inngest } from "./config/inngest.js";
import {
  fetchDailyJobListings,
  updateWeeklySalaryTrends,
  fetchDailyTechNews,
} from "./inngest/functions.js";

// Import local scheduler for development
import "./config/scheduler.js";

// Import routes
import authRoutes from "./routes/auth.routes.js";
import newsRoutes from "./routes/news.routes.js";
import jobRoutes from "./routes/job.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import notesRoutes from "./routes/notes.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import userRoutes from "./routes/user.routes.js";
import communityRoutes from "./routes/community.routes.js";
import companyRoutes from "./routes/company.routes.js";
import networkingRoutes from "./routes/networking.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

// Verify critical API keys on startup
console.log("🔑 Environment Variables Check:");
console.log(
  `   RAPIDAPI_KEY: ${process.env.RAPIDAPI_KEY ? "✅ Loaded" : "❌ Missing"}`
);
console.log(
  `   MONGODB_URI: ${process.env.MONGODB_URI ? "✅ Loaded" : "❌ Missing"}`
);

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Body parser middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging middleware - Disabled to reduce console noise
// if (process.env.NODE_ENV === "development") {
//   app.use(morgan("dev"));
// }

// Inngest endpoint
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [
      fetchDailyJobListings,
      updateWeeklySalaryTrends,
      fetchDailyTechNews,
    ],
  })
);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/users", userRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/networking", networkingRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "SmartGuide Platform API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      news: "/api/news",
      jobs: "/api/jobs",
      quiz: "/api/quiz",
      resume: "/api/resume",
      notes: "/api/notes",
      chat: "/api/chat",
      users: "/api/users",
      community: "/api/community",
    },
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  process.exit(1);
});
