import { Inngest } from "inngest";
import dotenv from "dotenv";

// Ensure dotenv is loaded
dotenv.config();

export const inngest = new Inngest({
  id: "smartguide-platform",
  name: "SmartGuide Platform",
  eventKey: process.env.INNGEST_EVENT_KEY,
  signingKey: process.env.INNGEST_SIGNING_KEY,
});

// Log Inngest configuration status
if (process.env.INNGEST_EVENT_KEY && process.env.INNGEST_SIGNING_KEY) {
  console.log("✅ Inngest configured successfully!");
  console.log("🌐 Inngest endpoint: http://localhost:5000/api/inngest");
  console.log(
    "📡 Event Key: " + process.env.INNGEST_EVENT_KEY.substring(0, 20) + "..."
  );
} else {
  console.log("⚠️  Inngest keys missing - using local scheduler only");
}
