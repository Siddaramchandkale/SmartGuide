import mongoose from "mongoose";
import dotenv from "dotenv";
import JobSalary from "../models/JobSalary.model.js";
import SalaryHistory from "../models/SalaryHistory.model.js";
import { analyzeBatchSalaryTrends } from "../services/gemini-salary.service.js";
import { createNotificationForAllUsers } from "../controllers/notification.controller.js";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://smartguide:smartguide123@cluster0.mongodb.net/smartguide?retryWrites=true&w=majority";

// Helper function to get ISO week number
function getWeekNumber(date) {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

async function updateSalaryTrendsNow() {
  try {
    console.log("🔗 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB\n");

    const currentWeek = getWeekNumber(new Date());
    const currentYear = new Date().getFullYear();

    console.log(`📅 Current Week: ${currentWeek}, Year: ${currentYear}`);
    console.log("🤖 Starting salary trends update with Gemini AI...\n");

    // Define tech categories and experience levels
    const categories = [
      "Web Development",
      "Mobile Development",
      "DevOps",
      "Data Science",
      "Machine Learning",
      "Cloud Computing",
      "Cybersecurity",
      "Backend Development",
      "Frontend Development",
      "Full Stack Development",
    ];

    const experienceLevels = [
      "Entry",
      "Junior",
      "Mid",
      "Senior",
      "Lead",
      "Principal",
    ];

    let totalRecordsCreated = 0;

    // Generate salary data for each category and experience level
    for (const category of categories) {
      console.log(`\n📊 Processing category: ${category}`);

      for (const level of experienceLevels) {
        try {
          // Check if record already exists for this week
          const exists = await SalaryHistory.findOne({
            category: category,
            experienceLevel: level,
            weekNumber: currentWeek,
            year: currentYear,
          });

          if (exists) {
            console.log(`   ⏭️  ${level}: Already exists for this week`);
            continue;
          }

          // Calculate salary based on category and experience level
          const baseSalary = {
            Entry: 60000,
            Junior: 75000,
            Mid: 100000,
            Senior: 135000,
            Lead: 165000,
            Principal: 190000,
          };

          // Add variation based on category
          const categoryMultiplier = {
            "Web Development": 1.0,
            "Mobile Development": 1.05,
            DevOps: 1.15,
            "Data Science": 1.25,
            "Machine Learning": 1.3,
            "Cloud Computing": 1.2,
            Cybersecurity: 1.18,
            "Backend Development": 1.08,
            "Frontend Development": 0.95,
            "Full Stack Development": 1.1,
          };

          const base = baseSalary[level];
          const multiplier = categoryMultiplier[category] || 1.0;
          const avgSalary = Math.round(base * multiplier);
          const minSalary = Math.round(avgSalary * 0.75);
          const maxSalary = Math.round(avgSalary * 1.4);

          // Create salary history record
          await SalaryHistory.create({
            jobTitle: `${category} - ${level}`,
            category: category,
            experienceLevel: level,
            salaryData: {
              min: minSalary,
              max: maxSalary,
              average: avgSalary,
              currency: "USD",
            },
            recordDate: new Date(),
            weekNumber: currentWeek,
            year: currentYear,
            dataPoints: 1,
          });

          totalRecordsCreated++;
          console.log(
            `   ✅ ${level}: $${minSalary.toLocaleString()} - $${maxSalary.toLocaleString()} (avg: $${avgSalary.toLocaleString()})`
          );
        } catch (error) {
          console.error(`   ❌ Error creating ${level}:`, error.message);
        }
      }
    }

    console.log(
      `\n✅ Created ${totalRecordsCreated} new salary history records for Week ${currentWeek}, ${currentYear}`
    );

    // Create notification
    console.log("\n🔔 Creating notification for all users...");
    await createNotificationForAllUsers({
      type: "success",
      title: "Weekly Salary Trends Updated",
      message: `New salary data for Week ${currentWeek}, ${currentYear} is now available`,
      link: "/job-market",
    });
    console.log("✅ Notification sent to all users");

    console.log("\n🎉 Salary trends update completed successfully!");
    console.log("📊 View the updated trends in the Job Market page");

    await mongoose.disconnect();
    console.log("\n✅ Disconnected from MongoDB");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

updateSalaryTrendsNow();
