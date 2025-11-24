/**
 * Manual trigger for job fetch
 * Run this to immediately fetch the latest jobs
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import JobSalary from "../models/JobSalary.model.js";
import { fetchLinkedInJobs } from "../services/real-job.service.js";

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI);

console.log("🚀 Manually triggering job fetch...\n");

// Job titles to fetch
const jobTitles = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
];

// Helper to categorize jobs
function categorizeJob(title) {
  const lowerTitle = title.toLowerCase();
  if (
    lowerTitle.includes("frontend") ||
    lowerTitle.includes("react") ||
    lowerTitle.includes("vue")
  )
    return "Frontend";
  if (
    lowerTitle.includes("backend") ||
    lowerTitle.includes("node") ||
    lowerTitle.includes("api")
  )
    return "Backend";
  if (lowerTitle.includes("full stack") || lowerTitle.includes("fullstack"))
    return "Full Stack";
  if (lowerTitle.includes("data") || lowerTitle.includes("analyst"))
    return "Data Science";
  if (lowerTitle.includes("devops") || lowerTitle.includes("sre"))
    return "DevOps";
  if (
    lowerTitle.includes("mobile") ||
    lowerTitle.includes("ios") ||
    lowerTitle.includes("android")
  )
    return "Mobile Development";
  if (
    lowerTitle.includes("machine learning") ||
    lowerTitle.includes("ai") ||
    lowerTitle.includes("ml")
  )
    return "AI/ML";
  if (lowerTitle.includes("security") || lowerTitle.includes("cyber"))
    return "Cybersecurity";
  if (
    lowerTitle.includes("cloud") ||
    lowerTitle.includes("aws") ||
    lowerTitle.includes("azure")
  )
    return "Cloud Computing";
  if (
    lowerTitle.includes("qa") ||
    lowerTitle.includes("test") ||
    lowerTitle.includes("quality")
  )
    return "QA/Testing";
  return "Software Development";
}

try {
  let totalFetched = 0;
  let totalSaved = 0;
  let totalSkipped = 0;

  for (const jobTitle of jobTitles) {
    console.log(`\n📋 Fetching jobs for: ${jobTitle}...`);

    try {
      const jobs = await fetchLinkedInJobs(jobTitle, "United States", 10);
      console.log(`   Found ${jobs.length} jobs`);
      totalFetched += jobs.length;

      for (const job of jobs) {
        try {
          // Check if job already exists
          const exists = await JobSalary.findOne({
            jobTitle: job.title,
            "company.name": job.company,
          });

          if (!exists) {
            await JobSalary.create({
              jobTitle: job.title,
              category: categorizeJob(job.title),
              company: {
                name: job.company,
                industry: job.industry || "Technology",
              },
              location: {
                country: "United States",
                city: job.location || "Remote",
                remote: job.location?.toLowerCase().includes("remote") || false,
              },
              employmentType: job.employmentType || "Full-time",
              experienceLevel: job.experienceLevel || "Mid",
              salaryRange: {
                min: Math.round((job.salaryMin || 80000) * 83), // Convert USD to INR
                max: Math.round((job.salaryMax || 150000) * 83), // Convert USD to INR
                currency: "INR",
                period: "yearly",
              },
              techStack: job.skills || [],
              requirements: job.requirements || [],
              benefits: job.benefits || [],
              sourceUrl: job.url || "",
              postedDate: job.postedDate
                ? new Date(job.postedDate)
                : new Date(),
              fetchedAt: new Date(), // Current timestamp
              trending: false,
            });
            totalSaved++;
            console.log(`   ✅ Saved: ${job.title} at ${job.company}`);
          } else {
            totalSkipped++;
          }
        } catch (err) {
          console.error(`   ❌ Error saving job: ${err.message}`);
        }
      }
    } catch (error) {
      console.error(`   ❌ Error fetching ${jobTitle}: ${error.message}`);
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - Total fetched: ${totalFetched}`);
  console.log(`   - New jobs saved: ${totalSaved}`);
  console.log(`   - Already existing: ${totalSkipped}`);
  console.log(`   - Total in database: ${await JobSalary.countDocuments()}`);

  // Show latest 5 jobs
  console.log(`\n💼 Latest 5 jobs in database:`);
  const latest = await JobSalary.find().sort({ fetchedAt: -1 }).limit(5);
  latest.forEach((job, i) => {
    const date = job.fetchedAt ? job.fetchedAt.toLocaleDateString() : "N/A";
    console.log(
      `   ${i + 1}. [${date}] ${job.jobTitle} at ${
        job.company?.name || "Unknown"
      } - $${job.salaryRange?.min}-${job.salaryRange?.max}`
    );
  });

  process.exit(0);
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
