import JobSalary from "../models/JobSalary.model.js";
import SalaryHistory from "../models/SalaryHistory.model.js";

// Use REAL job service with FREE APIs (Remotive, Arbeitnow, JSearch)
import {
  fetchLinkedInJobs,
  fetchSalaryTrends,
  fetchMarketAnalysis,
  getCareerInsights,
} from "../services/real-job.service.js";

// Use Gemini AI for salary trend analysis
import {
  analyzeSalaryTrendsWithGemini,
  analyzeBatchSalaryTrends,
  compareSalaries,
  getSalaryForecast,
} from "../services/gemini-salary.service.js";

// @desc    Get all job salaries
// @route   GET /api/jobs
// @access  Public
export const getAllJobs = async (req, res) => {
  try {
    const {
      category,
      experienceLevel,
      page = 1,
      limit = 20,
      search,
      trending,
      sortBy = "latest", // latest, salary, posted
    } = req.query;

    const query = {};
    if (category) query.category = category;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (trending === "true") query.trending = true;
    if (search) {
      query.$text = { $search: search };
    }

    // Determine sort order
    let sortOrder = {};
    switch (sortBy) {
      case "latest":
        sortOrder = { fetchedAt: -1, postedDate: -1 }; // Most recently fetched first
        break;
      case "posted":
        sortOrder = { postedDate: -1 }; // Most recently posted first
        break;
      case "salary":
        sortOrder = { "salaryRange.max": -1 }; // Highest salary first
        break;
      default:
        sortOrder = { fetchedAt: -1, postedDate: -1 };
    }

    const jobs = await JobSalary.find(query)
      .sort(sortOrder)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await JobSalary.countDocuments(query);

    res.status(200).json({
      success: true,
      data: jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
      sortedBy: sortBy,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res) => {
  try {
    const job = await JobSalary.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get salary statistics
// @route   GET /api/jobs/stats/overview
// @access  Public
export const getJobStats = async (req, res) => {
  try {
    const { category, experienceLevel } = req.query;

    const matchStage = {};
    if (category) matchStage.category = category;
    if (experienceLevel) matchStage.experienceLevel = experienceLevel;

    const stats = await JobSalary.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            category: "$category",
            experienceLevel: "$experienceLevel",
          },
          avgMinSalary: { $avg: "$salaryRange.min" },
          avgMaxSalary: { $avg: "$salaryRange.max" },
          count: { $sum: 1 },
        },
      },
      { $sort: { avgMaxSalary: -1 } },
    ]);

    // Get trending jobs
    const trending = await JobSalary.find({ trending: true })
      .sort({ "salaryRange.max": -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        statistics: stats,
        trending: trending,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get salary by tech stack
// @route   GET /api/jobs/stats/techstack
// @access  Public
export const getSalaryByTechStack = async (req, res) => {
  try {
    const techStackStats = await JobSalary.aggregate([
      { $unwind: "$techStack" },
      {
        $group: {
          _id: "$techStack",
          avgSalary: {
            $avg: { $avg: ["$salaryRange.min", "$salaryRange.max"] },
          },
          maxSalary: { $max: "$salaryRange.max" },
          minSalary: { $min: "$salaryRange.min" },
          count: { $sum: 1 },
        },
      },
      { $sort: { avgSalary: -1 } },
      { $limit: 20 },
    ]);

    res.status(200).json({
      success: true,
      data: techStackStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create job salary entry
// @route   POST /api/jobs
// @access  Private/Admin
export const createJob = async (req, res) => {
  try {
    const job = await JobSalary.create(req.body);

    res.status(201).json({
      success: true,
      data: job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update job salary
// @route   PUT /api/jobs/:id
// @access  Private/Admin
export const updateJob = async (req, res) => {
  try {
    const job = await JobSalary.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: Date.now() },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete job salary
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
export const deleteJob = async (req, res) => {
  try {
    const job = await JobSalary.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get salary trends over time
// @route   GET /api/jobs/trends/:jobTitle
// @access  Public
export const getSalaryTrends = async (req, res) => {
  try {
    const { jobTitle } = req.params;
    const { category, experienceLevel, weeks = 12 } = req.query;

    const weeksAgo = new Date();
    weeksAgo.setDate(weeksAgo.getDate() - weeks * 7);

    const query = {
      recordDate: { $gte: weeksAgo },
    };

    if (jobTitle && jobTitle !== "all") {
      query.jobTitle = { $regex: jobTitle, $options: "i" };
    }
    if (category) query.category = category;
    if (experienceLevel) query.experienceLevel = experienceLevel;

    const trends = await SalaryHistory.find(query)
      .sort({ recordDate: 1 })
      .lean();

    // Group by week and calculate averages
    const trendData = trends.reduce((acc, record) => {
      const weekKey = `${record.year}-W${record.weekNumber}`;
      if (!acc[weekKey]) {
        acc[weekKey] = {
          week: weekKey,
          date: record.recordDate,
          jobs: [],
          avgMin: 0,
          avgMax: 0,
          avgSalary: 0,
        };
      }
      acc[weekKey].jobs.push(record);
      return acc;
    }, {});

    // Calculate averages for each week
    const result = Object.values(trendData).map((week) => {
      const totalMin = week.jobs.reduce(
        (sum, job) => sum + job.salaryData.min,
        0
      );
      const totalMax = week.jobs.reduce(
        (sum, job) => sum + job.salaryData.max,
        0
      );
      const totalAvg = week.jobs.reduce(
        (sum, job) => sum + job.salaryData.average,
        0
      );
      const count = week.jobs.length;

      return {
        week: week.week,
        date: week.date,
        avgMin: Math.round(totalMin / count),
        avgMax: Math.round(totalMax / count),
        avgSalary: Math.round(totalAvg / count),
        dataPoints: count,
      };
    });

    res.status(200).json({
      success: true,
      data: result,
      period: `Last ${weeks} weeks`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get salary trends by category
// @route   GET /api/jobs/trends/category/:category
// @access  Public
export const getCategoryTrends = async (req, res) => {
  try {
    const { category } = req.params;
    const { weeks = 12 } = req.query;

    const weeksAgo = new Date();
    weeksAgo.setDate(weeksAgo.getDate() - weeks * 7);

    const trends = await SalaryHistory.aggregate([
      {
        $match: {
          category: category,
          recordDate: { $gte: weeksAgo },
        },
      },
      {
        $group: {
          _id: {
            week: "$weekNumber",
            year: "$year",
            experienceLevel: "$experienceLevel",
          },
          avgSalary: { $avg: "$salaryData.average" },
          avgMin: { $avg: "$salaryData.min" },
          avgMax: { $avg: "$salaryData.max" },
          recordDate: { $first: "$recordDate" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { recordDate: 1, "_id.experienceLevel": 1 },
      },
      {
        $addFields: {
          weekLabel: {
            $concat: [
              {
                $dateToString: {
                  format: "%b",
                  date: "$recordDate",
                },
              },
              " ",
              { $toString: "$_id.week" },
              ", ",
              { $toString: "$_id.year" },
            ],
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: trends,
      category: category,
      period: `Last ${weeks} weeks`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get overall market trends
// @route   GET /api/jobs/trends/market/overview
// @access  Public
export const getMarketTrends = async (req, res) => {
  try {
    const { weeks = 12 } = req.query;

    const weeksAgo = new Date();
    weeksAgo.setDate(weeksAgo.getDate() - weeks * 7);

    // Get trends by category (one average per category across all weeks)
    const categoryTrends = await SalaryHistory.aggregate([
      {
        $match: {
          recordDate: { $gte: weeksAgo },
        },
      },
      {
        $group: {
          _id: {
            category: "$category",
          },
          avgSalary: { $avg: "$salaryData.average" },
          avgMin: { $avg: "$salaryData.min" },
          avgMax: { $avg: "$salaryData.max" },
          recordDate: { $max: "$recordDate" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { avgSalary: -1 },
      },
    ]);

    // Get trends by experience level (sorted by actual date, not week number)
    const experienceTrends = await SalaryHistory.aggregate([
      {
        $match: {
          recordDate: { $gte: weeksAgo },
        },
      },
      {
        $group: {
          _id: {
            experienceLevel: "$experienceLevel",
            week: "$weekNumber",
            year: "$year",
          },
          avgSalary: { $avg: "$salaryData.average" },
          recordDate: { $first: "$recordDate" },
        },
      },
      {
        $sort: { recordDate: 1, "_id.experienceLevel": 1 },
      },
      {
        $addFields: {
          weekLabel: {
            $concat: [
              {
                $dateToString: {
                  format: "%b",
                  date: "$recordDate",
                },
              },
              " ",
              { $toString: "$_id.week" },
              ", ",
              { $toString: "$_id.year" },
            ],
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byCategory: categoryTrends,
        byExperience: experienceTrends,
      },
      period: `Last ${weeks} weeks`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Fetch latest jobs from LinkedIn via OpenAI
// @route   POST /api/jobs/fetch-linkedin
// @access  Private/Admin
export const fetchLatestLinkedInJobs = async (req, res) => {
  try {
    const { jobTitle, location, count } = req.body;

    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: "Job title is required",
      });
    }

    console.log(
      `Fetching ${count || 10} LinkedIn jobs for: ${jobTitle} in ${
        location || "United States"
      }`
    );

    // Fetch jobs using OpenAI
    const jobs = await fetchLinkedInJobs(jobTitle, location, count);

    // Save jobs to database
    const savedJobs = [];
    for (const job of jobs) {
      const jobData = {
        title: job.title,
        category: categorizeJob(job.title),
        company: job.company,
        location: job.location,
        employmentType: job.employmentType || "Full-time",
        experienceLevel: job.experienceLevel,
        salaryRange: {
          min: job.salaryMin,
          max: job.salaryMax,
          currency: "USD",
        },
        techStack: job.techStack,
        description: job.description,
        requirements: extractRequirements(job.description),
        benefits: [],
        source: "LinkedIn",
        sourceUrl: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
          job.title
        )}`,
        postedDate: new Date(job.postedDate),
        lastUpdated: new Date(),
      };

      // Check if job already exists
      const existingJob = await JobSalary.findOne({
        title: jobData.title,
        company: jobData.company,
      });

      if (existingJob) {
        // Update existing job
        Object.assign(existingJob, jobData);
        await existingJob.save();
        savedJobs.push(existingJob);
      } else {
        // Create new job
        const newJob = await JobSalary.create(jobData);
        savedJobs.push(newJob);
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully fetched and saved ${savedJobs.length} jobs`,
      data: savedJobs,
    });
  } catch (error) {
    console.error("Error fetching LinkedIn jobs:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Fetch salary trends via OpenAI
// @route   POST /api/jobs/fetch-salary-trends
// @access  Private/Admin
export const fetchLatestSalaryTrends = async (req, res) => {
  try {
    const { techStack, experienceLevel } = req.body;

    if (!techStack) {
      return res.status(400).json({
        success: false,
        message: "Tech stack is required",
      });
    }

    console.log(
      `Fetching salary trends for: ${techStack} (${
        experienceLevel || "Mid Level"
      })`
    );

    // Fetch salary trends using OpenAI
    const trends = await fetchSalaryTrends(techStack, experienceLevel);

    // Save to SalaryHistory
    const salaryHistory = await SalaryHistory.create({
      category: categorizeJob(techStack),
      experienceLevel: trends.experienceLevel,
      salaryData: {
        min: trends.salaryRange.min,
        max: trends.salaryRange.max,
        average: trends.averageSalary,
        median: trends.averageSalary,
      },
      dataPoints: trends.topCompanies.length,
      sources: ["Glassdoor", "LinkedIn", "Levels.fyi", "Payscale", "Indeed"],
      marketData: {
        demand: trends.marketDemand,
        growth: trends.trend.percentage,
        topCompanies: trends.topCompanies.map((c) => c.name),
        relatedSkills: trends.relatedSkills,
      },
      recordDate: new Date(),
      weekNumber: getWeekNumber(new Date()),
      year: new Date().getFullYear(),
    });

    // Update or create JobSalary entry
    let jobSalary = await JobSalary.findOne({
      title: techStack,
      category: categorizeJob(techStack),
    });

    if (jobSalary) {
      jobSalary.salaryRange = {
        min: trends.salaryRange.min,
        max: trends.salaryRange.max,
        currency: "USD",
      };
      jobSalary.trending = trends.trend.direction === "increasing";
      jobSalary.lastUpdated = new Date();
      await jobSalary.save();
    } else {
      jobSalary = await JobSalary.create({
        title: `${techStack} Developer`,
        category: categorizeJob(techStack),
        experienceLevel: trends.experienceLevel,
        salaryRange: {
          min: trends.salaryRange.min,
          max: trends.salaryRange.max,
          currency: "USD",
        },
        techStack: [techStack, ...trends.relatedSkills],
        description: trends.insights.join(". "),
        trending: trends.trend.direction === "increasing",
        source: "Multiple Sources",
        lastUpdated: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: "Successfully fetched and saved salary trends",
      data: {
        trends,
        salaryHistory,
        jobSalary,
      },
    });
  } catch (error) {
    console.error("Error fetching salary trends:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get market analysis
// @route   GET /api/jobs/market-analysis
// @access  Public
export const getMarketAnalysis = async (req, res) => {
  try {
    console.log("Fetching comprehensive market analysis...");

    // Fetch market analysis using OpenAI
    const analysis = await fetchMarketAnalysis();

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Error fetching market analysis:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get career insights
// @route   POST /api/jobs/career-insights
// @access  Private
export const getUserCareerInsights = async (req, res) => {
  try {
    const { skills, experienceLevel, targetRole } = req.body;

    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Skills array is required",
      });
    }

    console.log(
      `Getting career insights for ${targetRole || "career advancement"}`
    );

    // Get career insights using OpenAI
    const insights = await getCareerInsights(
      skills,
      experienceLevel || "Mid Level",
      targetRole || "Senior Developer"
    );

    res.status(200).json({
      success: true,
      data: insights,
    });
  } catch (error) {
    console.error("Error getting career insights:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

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

// Helper function to extract requirements from description
function extractRequirements(description) {
  // Simple extraction - in real scenario, you'd use more sophisticated NLP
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

// @desc    Get Gemini-powered salary analysis for a tech stack
// @route   POST /api/jobs/gemini-salary-analysis
// @access  Public
export const getGeminiSalaryAnalysis = async (req, res) => {
  try {
    const { techStack } = req.body;

    if (!techStack) {
      return res.status(400).json({
        success: false,
        message: "Tech stack is required",
      });
    }

    console.log(`🤖 Getting Gemini AI salary analysis for ${techStack}...`);

    const analysis = await analyzeSalaryTrendsWithGemini(techStack);

    if (!analysis) {
      return res.status(500).json({
        success: false,
        message: "Failed to get salary analysis from Gemini",
      });
    }

    // Save to salary history
    try {
      await SalaryHistory.create({
        techStack: analysis.techStack,
        averageSalary: analysis.averageSalary,
        minSalary: analysis.salaryRange.min,
        maxSalary: analysis.salaryRange.max,
        demandLevel: analysis.demandLevel,
        growthRate: analysis.growthRate,
        source: "Gemini AI",
        dataPoints: analysis,
      });
    } catch (dbError) {
      console.error("Error saving to history:", dbError.message);
    }

    res.status(200).json({
      success: true,
      message: `Salary analysis for ${techStack} generated by Gemini AI`,
      data: analysis,
    });
  } catch (error) {
    console.error("Error in Gemini salary analysis:", error);
    res.status(500).json({
      success: false,
      message: "Error analyzing salary trends",
      error: error.message,
    });
  }
};

// @desc    Get salary comparison for multiple tech stacks
// @route   POST /api/jobs/compare-salaries
// @access  Public
export const compareTechStackSalaries = async (req, res) => {
  try {
    const { techStacks } = req.body;

    if (!techStacks || !Array.isArray(techStacks) || techStacks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Tech stacks array is required",
      });
    }

    console.log(`📊 Comparing salaries for: ${techStacks.join(", ")}`);

    const comparison = await compareSalaries(techStacks);

    res.status(200).json({
      success: true,
      message: `Salary comparison for ${techStacks.length} tech stacks`,
      data: comparison,
    });
  } catch (error) {
    console.error("Error comparing salaries:", error);
    res.status(500).json({
      success: false,
      message: "Error comparing salaries",
      error: error.message,
    });
  }
};

// @desc    Get salary forecast using Gemini AI
// @route   POST /api/jobs/salary-forecast
// @access  Public
export const getSalaryForecastController = async (req, res) => {
  try {
    const { techStack, years = 3 } = req.body;

    if (!techStack) {
      return res.status(400).json({
        success: false,
        message: "Tech stack is required",
      });
    }

    console.log(`🔮 Getting ${years}-year salary forecast for ${techStack}...`);

    const forecast = await getSalaryForecast(techStack, years);

    if (!forecast) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate salary forecast",
      });
    }

    res.status(200).json({
      success: true,
      message: `${years}-year salary forecast for ${techStack}`,
      data: forecast,
    });
  } catch (error) {
    console.error("Error getting salary forecast:", error);
    res.status(500).json({
      success: false,
      message: "Error generating salary forecast",
      error: error.message,
    });
  }
};

// @desc    Update weekly salary trends using Gemini AI
// @route   POST /api/jobs/update-gemini-trends
// @access  Admin
export const updateGeminiSalaryTrends = async (req, res) => {
  try {
    console.log("🔄 Updating weekly salary trends with Gemini AI...");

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

    const results = await analyzeBatchSalaryTrends(techStacks);

    // Save all trends to database
    let savedCount = 0;
    for (const trend of results.trends) {
      try {
        await SalaryHistory.create({
          techStack: trend.techStack,
          averageSalary: trend.averageSalary,
          minSalary: trend.salaryRange.min,
          maxSalary: trend.salaryRange.max,
          demandLevel: trend.demandLevel,
          growthRate: trend.growthRate,
          source: "Gemini AI - Weekly Update",
          dataPoints: trend,
        });
        savedCount++;
      } catch (dbError) {
        console.error(`Error saving ${trend.techStack}:`, dbError.message);
      }
    }

    console.log(`✅ Saved ${savedCount} salary trends to database`);

    res.status(200).json({
      success: true,
      message: `Updated salary trends for ${savedCount}/${techStacks.length} tech stacks`,
      data: {
        analyzed: results.analyzed,
        total: results.total,
        saved: savedCount,
        failed: results.failed,
      },
    });
  } catch (error) {
    console.error("Error updating Gemini salary trends:", error);
    res.status(500).json({
      success: false,
      message: "Error updating salary trends",
      error: error.message,
    });
  }
};

// Helper function to get week number
function getWeekNumber(date) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}
