import { serve } from "inngest/express";
import { inngest } from "../config/inngest.js";
import {
  fetchDailyTechNews,
  fetchDailyJobListings,
  updateWeeklySalaryTrends,
} from "./functions.js";

// Inngest serve handler - exposes /api/inngest endpoint for Inngest platform
export const inngestServe = serve({
  client: inngest,
  functions: [
    fetchDailyTechNews, // Runs at 6 AM daily
    fetchDailyJobListings, // Runs at 7 AM daily
    updateWeeklySalaryTrends, // Runs every Sunday at 3 AM
  ],
});
