import { inngest } from "../config/inngest.js";
import JobSalary from "../models/JobSalary.model.js";
import SalaryHistory from "../models/SalaryHistory.model.js";
import TechNews from "../models/TechNews.model.js";
import axios from "axios";

// Use REAL job service with FREE APIs (Remotive, Arbeitnow)
import {
  fetchRealJobs,
  categorizeRealJob,
  extractExperienceLevel,
  extractSalary,
} from "../services/real-job-fetch.service.js";

// Old service (deprecated, keeping for salary analysis)
import {
  fetchLinkedInJobs,
  fetchSalaryTrends,
  fetchMarketAnalysis,
} from "../services/real-job.service.js";

// Use real news service
import { fetchLatestTechNews } from "../services/news.service.js";

// Use Gemini AI for salary trends
import { analyzeBatchSalaryTrends } from "../services/gemini-salary.service.js";

// Import notification helper
import { createNotificationForAllUsers } from "../controllers/notification.controller.js";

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

// Function to fetch daily tech news using real news service
export const fetchDailyTechNews = inngest.createFunction(
  {
    id: "fetch-daily-tech-news",
    name: "Fetch Daily Tech News",
  },
  { cron: "0 6 * * *" }, // Run every day at 6 AM
  async ({ event, step }) => {
    console.log("📰 Starting daily tech news fetch and cleanup...");

    // Step 1: Delete articles older than 10 days
    const deleteResult = await step.run("delete-old-articles", async () => {
      try {
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

        const result = await TechNews.deleteMany({
          publishedAt: { $lt: tenDaysAgo },
        });

        console.log(
          `🗑️  Deleted ${result.deletedCount} articles older than 10 days`
        );
        return result.deletedCount;
      } catch (error) {
        console.error("Error deleting old articles:", error.message);
        return 0;
      }
    });

    // Step 2: Fetch news from real APIs
    const newsResult = await step.run("fetch-tech-news", async () => {
      try {
        const result = await fetchLatestTechNews();
        console.log(
          `✅ Fetched ${result.count} articles from ${result.source}`
        );
        return result;
      } catch (error) {
        console.error("Error fetching news:", error.message);
        return { success: false, articles: [], count: 0 };
      }
    });

    // Step 3: Save new articles to database
    const savedArticles = await step.run("save-articles", async () => {
      if (!newsResult.success || newsResult.articles.length === 0) {
        return [];
      }

      const saved = [];

      for (const article of newsResult.articles) {
        try {
          // Check if article already exists
          const exists = await TechNews.findOne({ url: article.url });

          if (!exists) {
            const news = await TechNews.create({
              title: article.title,
              description: article.description,
              url: article.url,
              imageUrl: article.imageUrl,
              source: article.source,
              publishedAt: article.publishedAt,
              category:
                article.category ||
                categorizeTechNews(article.title + " " + article.description),
            });
            saved.push(news);
          }
        } catch (err) {
          console.error(`Error saving article: ${article.title}`, err.message);
        }
      }

      console.log(`✅ Saved ${saved.length} new articles to database`);

      // Create notification for all users if new articles were saved
      if (saved.length > 0) {
        await createNotificationForAllUsers({
          type: "success",
          title: "Daily Tech News Updated",
          message: `${saved.length} new tech articles available to read`,
          link: "/tech-news",
        });
        console.log(
          `📬 Created notifications for all users about ${saved.length} new articles`
        );
      }

      return saved;
    });

    return {
      success: true,
      source: newsResult.source,
      articlesProcessed: newsResult.count,
      newArticlesSaved: savedArticles.length,
      oldArticlesDeleted: deleteResult,
    };
  }
);

// Helper function to categorize tech news
function categorizeTechNews(text) {
  const categories = {
    "AI & ML": [
      "artificial intelligence",
      "machine learning",
      "deep learning",
      "neural network",
      "chatgpt",
      "gpt-4",
      "ai model",
    ],
    "Web Development": [
      "react",
      "vue",
      "angular",
      "javascript",
      "typescript",
      "web app",
      "frontend",
      "backend",
    ],
    "Mobile Development": [
      "ios",
      "android",
      "react native",
      "flutter",
      "mobile app",
      "swift",
      "kotlin",
    ],
    "Cloud & DevOps": [
      "aws",
      "azure",
      "google cloud",
      "kubernetes",
      "docker",
      "devops",
      "cloud computing",
    ],
    Cybersecurity: [
      "security",
      "hacking",
      "vulnerability",
      "breach",
      "encryption",
      "cybersecurity",
      "malware",
    ],
    Blockchain: [
      "blockchain",
      "cryptocurrency",
      "bitcoin",
      "ethereum",
      "web3",
      "nft",
      "crypto",
    ],
    "Data Science": [
      "data science",
      "big data",
      "analytics",
      "data analysis",
      "machine learning",
      "python",
    ],
    Programming: [
      "programming",
      "coding",
      "software development",
      "developer",
      "code",
      "github",
    ],
  };

  const lowerText = text.toLowerCase();

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some((keyword) => lowerText.includes(keyword))) {
      return category;
    }
  }

  return "Other";
}

// NEW: Function to fetch REAL job listings DAILY (TODAY ONLY)
export const fetchDailyJobListings = inngest.createFunction(
  {
    id: "fetch-daily-job-listings",
    name: "Fetch 20 Real Job Listings Daily (Today Only)",
  },
  { cron: "0 7 * * *" }, // Run every day at 7 AM
  async ({ event, step }) => {
    const today = new Date().toLocaleDateString();
    console.log(`Starting REAL job listings fetch for ${today}...`);
    console.log("📅 Only fetching jobs posted TODAY (within last 24 hours)");

    const results = await step.run("fetch-real-jobs-today", async () => {
      try {
        // Define search queries for real job APIs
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

        // Fetch real jobs from free APIs (TODAY ONLY)
        const jobs = await fetchRealJobs(queries, 20);

        if (jobs.length === 0) {
          console.log(
            "⚠️  No jobs posted today. APIs might be down or rate-limited."
          );
          return { totalSaved: 0, date: new Date().toISOString() };
        }

        let savedCount = 0;

        // Process each real job
        for (const job of jobs) {
          try {
            // Check if job already exists (by URL to avoid duplicates)
            const exists = await JobSalary.findOne({ sourceUrl: job.url });

            if (!exists) {
              const salaryRange = extractSalary(job.salary, job.description);

              await JobSalary.create({
                jobTitle: job.title,
                category: categorizeRealJob(job.title, job.description),
                company: {
                  name: job.company,
                  industry: "Technology",
                },
                location: {
                  country: job.location.includes("Remote")
                    ? "Remote"
                    : "United States",
                  city: job.location,
                  remote: job.location.toLowerCase().includes("remote"),
                },
                employmentType: job.jobType,
                experienceLevel: extractExperienceLevel(
                  job.title,
                  job.description
                ),
                salaryRange: {
                  min: salaryRange.min,
                  max: salaryRange.max,
                  currency: "USD",
                  period: "yearly",
                },
                techStack: job.tags || [],
                requirements: [],
                benefits: [],
                sourceUrl: job.applyUrl, // Real application URL!
                postedDate: job.publishedAt,
                fetchedAt: new Date(),
                trending: false,
              });
              savedCount++;
            }
          } catch (err) {
            console.error(`❌ Error saving job: ${job.title}`, err.message);
          }
        }

        console.log(`✅ Saved ${savedCount} new REAL job listings for TODAY`);
        console.log(
          `📊 Total jobs in database: ${await JobSalary.countDocuments()}`
        );

        // Create notification for all users if new jobs were saved
        if (savedCount > 0) {
          await createNotificationForAllUsers({
            type: "info",
            title: "New Job Salaries Updated",
            message: `${savedCount} new job listings with salary data added`,
            link: "/job-market",
          });
          console.log(
            `📬 Created notifications for all users about ${savedCount} new jobs`
          );
        }

        return { totalSaved: savedCount, date: new Date().toISOString() };
      } catch (error) {
        console.error("❌ Error in scheduled job fetch:", error.message);
        return {
          totalSaved: 0,
          error: error.message,
          date: new Date().toISOString(),
        };
      }
    });

    console.log(`Daily job fetch completed at ${new Date().toISOString()}`);
    return results;
  }
);

// NEW: Function to update salary trends weekly via OpenAI
// Update weekly salary trends using Gemini AI
export const updateWeeklySalaryTrends = inngest.createFunction(
  {
    id: "update-weekly-salary-trends",
    name: "Update Weekly Salary Trends via Gemini AI",
  },
  { cron: "0 3 * * 0" }, // Run every Sunday at 3 AM
  async ({ event, step }) => {
    console.log("🤖 Starting weekly salary trends update with Gemini AI...");

    // Define popular tech stacks to track
    const techStacks = [
      "React",
      "Node.js",
      "Python",
      "JavaScript",
      "TypeScript",
      "AWS",
      "Docker",
      "MongoDB",
      "PostgreSQL",
      "Vue.js",
      "Angular",
      "Java",
      "Kubernetes",
      "DevOps",
      "Machine Learning",
    ];

    const results = {
      totalUpdated: 0,
      errors: [],
      source: "Gemini AI",
    };

    // Step 1: Batch analyze all tech stacks using Gemini
    const analysisResult = await step.run("analyze-with-gemini", async () => {
      try {
        console.log(
          `Analyzing ${techStacks.length} tech stacks with Gemini AI...`
        );
        const result = await analyzeBatchSalaryTrends(techStacks);
        console.log(
          `✅ Analyzed ${result.analyzed}/${result.total} tech stacks`
        );
        return result;
      } catch (error) {
        console.error("Error in Gemini analysis:", error.message);
        return { success: false, trends: [], failed: techStacks };
      }
    });

    // Step 2: Save results to database
    await step.run("save-salary-trends", async () => {
      for (const trend of analysisResult.trends) {
        try {
          // Save to SalaryHistory
          await SalaryHistory.create({
            techStack: trend.techStack,
            averageSalary: trend.averageSalary,
            minSalary: trend.salaryRange.min,
            maxSalary: trend.salaryRange.max,
            demandLevel: trend.demandLevel,
            growthRate: trend.growthRate,
            source: "Gemini AI - Weekly Update",
            dataPoints: trend,
            recordDate: new Date(),
            weekNumber: getWeekNumber(new Date()),
            year: new Date().getFullYear(),
          });

          // Update or create JobSalary entry
          const experienceLevels = ["Entry", "Mid", "Senior"];
          for (const level of experienceLevels) {
            const salaryData = trend.experienceLevels[level.toLowerCase()];
            if (!salaryData) continue;

            let jobSalary = await JobSalary.findOne({
              title: `${trend.techStack} Developer`,
              experienceLevel: level,
            });

            if (jobSalary) {
              jobSalary.salaryRange = {
                min: salaryData.min,
                max: salaryData.max,
                currency: "USD",
              };
              jobSalary.trending = trend.growthRate > 5;
              jobSalary.lastUpdated = new Date();
              await jobSalary.save();
            } else {
              await JobSalary.create({
                title: `${trend.techStack} Developer`,
                category: categorizeJob(trend.techStack),
                experienceLevel: level,
                salaryRange: {
                  min: salaryData.min,
                  max: salaryData.max,
                  currency: "USD",
                },
                techStack: [
                  trend.techStack,
                  ...trend.relatedSkills.slice(0, 5),
                ],
                description: trend.insights,
                trending: trend.growthRate > 5,
                source: "Gemini AI",
                lastUpdated: new Date(),
              });
            }
          }

          results.totalUpdated++;
          console.log(`✅ Updated salary trends for ${trend.techStack}`);
        } catch (error) {
          console.error(`Error saving ${trend.techStack}:`, error.message);
          results.errors.push({
            techStack: trend.techStack,
            error: error.message,
          });
        }
      }
    });

    // Log failed analyses
    if (analysisResult.failed && analysisResult.failed.length > 0) {
      console.log(`⚠️  Failed to analyze: ${analysisResult.failed.join(", ")}`);
      analysisResult.failed.forEach((tech) => {
        results.errors.push({
          techStack: tech,
          error: "Gemini analysis failed",
        });
      });
    }

    console.log(
      `✅ Salary trends update completed. Updated: ${results.totalUpdated}/${techStacks.length}`
    );
    return results;
  }
);

// Helper function to categorize jobs
function categorizeJob(title) {
  const titleLower = title.toLowerCase();

  if (
    titleLower.includes("frontend") ||
    titleLower.includes("react") ||
    titleLower.includes("vue") ||
    titleLower.includes("angular")
  ) {
    return "Frontend Development";
  } else if (
    titleLower.includes("backend") ||
    titleLower.includes("node") ||
    titleLower.includes("api")
  ) {
    return "Backend Development";
  } else if (
    titleLower.includes("fullstack") ||
    titleLower.includes("full stack") ||
    titleLower.includes("full-stack")
  ) {
    return "Full Stack Development";
  } else if (
    titleLower.includes("mobile") ||
    titleLower.includes("ios") ||
    titleLower.includes("android") ||
    titleLower.includes("react native")
  ) {
    return "Mobile Development";
  } else if (
    titleLower.includes("data") ||
    titleLower.includes("analyst") ||
    titleLower.includes("scientist")
  ) {
    return "Data Science";
  } else if (
    titleLower.includes("devops") ||
    titleLower.includes("sre") ||
    titleLower.includes("infrastructure")
  ) {
    return "DevOps";
  } else if (
    titleLower.includes("ml") ||
    titleLower.includes("machine learning") ||
    titleLower.includes("ai") ||
    titleLower.includes("artificial intelligence")
  ) {
    return "Machine Learning";
  } else if (titleLower.includes("security") || titleLower.includes("cyber")) {
    return "Cybersecurity";
  } else if (
    titleLower.includes("cloud") ||
    titleLower.includes("aws") ||
    titleLower.includes("azure") ||
    titleLower.includes("gcp")
  ) {
    return "Cloud Computing";
  } else if (
    titleLower.includes("blockchain") ||
    titleLower.includes("web3") ||
    titleLower.includes("crypto")
  ) {
    return "Blockchain";
  }

  return "Software Development";
}

// Helper function to extract requirements
function extractRequirements(description) {
  const requirements = [];

  if (description.toLowerCase().includes("bachelor")) {
    requirements.push("Bachelor's degree in Computer Science or related field");
  }
  if (description.toLowerCase().includes("years")) {
    const match = description.match(/(\d+)\+?\s*years?/i);
    if (match) {
      requirements.push(`${match[1]}+ years of experience`);
    }
  }

  return requirements;
}

// Function to send weekly digest
export const sendWeeklyDigest = inngest.createFunction(
  {
    id: "send-weekly-digest",
    name: "Send Weekly Tech Digest",
  },
  { cron: "0 9 * * 1" }, // Run every Monday at 9 AM
  async ({ event, step }) => {
    // Implementation for weekly digest
    return { success: true };
  }
);
