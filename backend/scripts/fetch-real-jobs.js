/**
 * Fetch and save REAL job postings from free APIs
 * Run this to get actual jobs with apply links
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import JobSalary from "../models/JobSalary.model.js";
import {
  fetchRealJobs,
  categorizeRealJob,
  extractExperienceLevel,
  extractSalary,
} from "../services/real-job-fetch.service.js";

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI);

console.log("🚀 Fetching REAL job postings from free APIs...\n");

try {
  // Define search queries
  const queries = [
    "javascript developer",
    "react developer",
    "node.js developer",
    "python developer",
    "full stack developer",
    "frontend engineer",
    "backend engineer",
    "software engineer",
  ];

  // Fetch real jobs
  const jobs = await fetchRealJobs(queries, 20);

  if (jobs.length === 0) {
    console.log("⚠️  No jobs fetched. The APIs might be down or rate-limited.");
    process.exit(0);
  }

  console.log(`\n📋 Processing ${jobs.length} real jobs...`);

  let savedCount = 0;
  let skippedCount = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const job of jobs) {
    try {
      // Check if job already exists (by URL)
      const exists = await JobSalary.findOne({ sourceUrl: job.url });

      if (exists) {
        skippedCount++;
        console.log(
          `⏭️  Skipped: ${job.title} at ${job.company} (already exists)`
        );
        continue;
      }

      // Extract salary
      const salaryRange = extractSalary(job.salary, job.description);

      // Convert USD to INR (1 USD = 83 INR)
      const USD_TO_INR = 83;
      const minINR = Math.round(salaryRange.min * USD_TO_INR);
      const maxINR = Math.round(salaryRange.max * USD_TO_INR);

      // Create job entry
      await JobSalary.create({
        jobTitle: job.title,
        category: categorizeRealJob(job.title, job.description),
        company: {
          name: job.company,
          industry: "Technology",
        },
        location: {
          country: job.location.includes("Remote") ? "Remote" : "United States",
          city: job.location,
          remote: job.location.toLowerCase().includes("remote"),
        },
        employmentType: job.jobType,
        experienceLevel: extractExperienceLevel(job.title, job.description),
        salaryRange: {
          min: minINR,
          max: maxINR,
          currency: "INR",
          period: "yearly",
        },
        techStack: job.tags || [],
        requirements: [],
        benefits: [],
        sourceUrl: job.applyUrl, // Real application URL
        postedDate: job.publishedAt,
        fetchedAt: new Date(),
        trending: false,
      });

      savedCount++;
      console.log(`✅ Saved: ${job.title} at ${job.company}`);
      console.log(`   Apply: ${job.applyUrl}`);
    } catch (err) {
      console.error(`❌ Error saving job: ${err.message}`);
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - Total fetched: ${jobs.length}`);
  console.log(`   - New jobs saved: ${savedCount}`);
  console.log(`   - Already existing: ${skippedCount}`);
  console.log(`   - Total in database: ${await JobSalary.countDocuments()}`);

  // Show latest 5 REAL jobs with apply links
  console.log(`\n💼 Latest 5 REAL jobs in database:`);
  const latest = await JobSalary.find({
    sourceUrl: { $exists: true, $ne: null },
  })
    .sort({ fetchedAt: -1 })
    .limit(5);

  latest.forEach((job, i) => {
    const date = job.fetchedAt ? job.fetchedAt.toLocaleDateString() : "N/A";
    console.log(
      `   ${i + 1}. [${date}] ${job.jobTitle} at ${
        job.company?.name || "Unknown"
      }`
    );
    console.log(`      💰 $${job.salaryRange?.min}-${job.salaryRange?.max}`);
    console.log(`      🔗 Apply: ${job.sourceUrl}`);
  });

  process.exit(0);
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
