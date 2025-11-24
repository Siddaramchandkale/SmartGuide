/**
 * Real Job Service - Fetches actual job listings from free APIs
 * Uses multiple free job APIs to get real-time job data
 */

import axios from "axios";

/**
 * Fetch real jobs from Remotive API (FREE, no API key needed)
 * Specializes in remote tech jobs
 */
async function fetchRemotiveJobs(jobTitle) {
  try {
    const response = await axios.get("https://remotive.com/api/remote-jobs", {
      params: {
        search: jobTitle,
        limit: 10,
      },
    });

    if (response.data && response.data.jobs) {
      return response.data.jobs.slice(0, 10).map((job) => ({
        company: job.company_name,
        title: job.title,
        location: job.candidate_required_location || "Remote",
        salaryMin: extractSalary(job.salary, "min"),
        salaryMax: extractSalary(job.salary, "max"),
        description: job.description,
        experienceLevel: categorizeExperience(job.title),
        techStack: extractTechStack(job.description + " " + job.title),
        jobType: job.job_type || "Full-time",
        postedDate: new Date(job.publication_date),
        url: job.url,
        source: "Remotive",
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ Remotive API error:", error.message);
    return [];
  }
}

/**
 * Fetch real jobs from Arbeitnow API (FREE, no API key needed)
 * European tech jobs
 */
async function fetchArbeitnowJobs(jobTitle) {
  try {
    const response = await axios.get(
      "https://www.arbeitnow.com/api/job-board-api",
      {
        timeout: 5000,
      }
    );

    if (response.data && response.data.data) {
      // Filter by job title
      const filtered = response.data.data
        .filter(
          (job) =>
            job.title.toLowerCase().includes(jobTitle.toLowerCase()) ||
            job.tags.some((tag) =>
              tag.toLowerCase().includes(jobTitle.toLowerCase())
            )
        )
        .slice(0, 10);

      return filtered.map((job) => ({
        company: job.company_name,
        title: job.title,
        location: job.location,
        salaryMin: extractSalaryFromTags(job.tags, "min"),
        salaryMax: extractSalaryFromTags(job.tags, "max"),
        description: job.description,
        experienceLevel: categorizeExperience(job.title),
        techStack: job.tags || [],
        jobType: job.job_types?.[0] || "Full-time",
        postedDate: new Date(job.created_at),
        url: job.url,
        source: "Arbeitnow",
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ Arbeitnow API error:", error.message);
    return [];
  }
}

/**
 * Fetch real jobs from JSearch API (RapidAPI - 100 free requests/day)
 * Real-time jobs from LinkedIn, Indeed, Glassdoor, ZipRecruiter
 */
async function fetchJSearchJobs(jobTitle) {
  try {
    const apiKey = process.env.RAPIDAPI_KEY;
    if (!apiKey) {
      console.log("⚠️  No RapidAPI key found. Skipping JSearch.");
      return [];
    }

    const response = await axios.get("https://jsearch.p.rapidapi.com/search", {
      params: {
        query: `${jobTitle} developer`,
        page: "1",
        num_pages: "1",
        date_posted: "today",
      },
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
      timeout: 5000,
    });

    if (response.data && response.data.data) {
      return response.data.data.slice(0, 10).map((job) => ({
        company: job.employer_name,
        title: job.job_title,
        location: job.job_city
          ? `${job.job_city}, ${job.job_state || job.job_country}`
          : "Remote",
        salaryMin: job.job_min_salary || null,
        salaryMax: job.job_max_salary || null,
        description: job.job_description,
        experienceLevel:
          job.job_experience_in_place_of_education ||
          categorizeExperience(job.job_title),
        techStack: extractTechStack(job.job_description + " " + job.job_title),
        jobType: job.job_employment_type || "Full-time",
        postedDate: new Date(job.job_posted_at_datetime_utc),
        url: job.job_apply_link,
        source: "JSearch",
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ JSearch API error:", error.message);
    return [];
  }
}

/**
 * Main function to fetch LinkedIn jobs (aggregates from multiple sources)
 */
export async function fetchLinkedInJobs(jobTitles = ["Full Stack Developer"]) {
  console.log("🔍 Fetching REAL job listings from multiple sources...");

  const allJobs = [];

  for (const jobTitle of jobTitles) {
    console.log(`   Searching for: ${jobTitle}`);

    // Fetch from all sources in parallel
    const [remotiveJobs, arbeitnowJobs, jsearchJobs] = await Promise.all([
      fetchRemotiveJobs(jobTitle),
      fetchArbeitnowJobs(jobTitle),
      fetchJSearchJobs(jobTitle),
    ]);

    allJobs.push(...remotiveJobs, ...arbeitnowJobs, ...jsearchJobs);
  }

  // Remove duplicates based on title + company
  const uniqueJobs = removeDuplicates(allJobs);

  console.log(
    `✅ Found ${uniqueJobs.length} REAL jobs from ${jobTitles.length} searches`
  );

  return {
    success: true,
    count: uniqueJobs.length,
    jobs: uniqueJobs,
    sources: ["Remotive", "Arbeitnow", "JSearch"],
    fetchedAt: new Date(),
  };
}

/**
 * Fetch salary trends from real job data
 */
export async function fetchSalaryTrends(
  techStacks = ["React", "Node.js", "Python"]
) {
  console.log("💰 Fetching REAL salary trends...");

  const trends = [];

  for (const tech of techStacks) {
    const jobs = await fetchLinkedInJobs([tech]);

    const salaries = jobs.jobs
      .filter((job) => job.salaryMin && job.salaryMax)
      .map((job) => ({
        min: job.salaryMin,
        max: job.salaryMax,
        avg: (job.salaryMin + job.salaryMax) / 2,
      }));

    if (salaries.length > 0) {
      const avgMin = Math.round(
        salaries.reduce((sum, s) => sum + s.min, 0) / salaries.length
      );
      const avgMax = Math.round(
        salaries.reduce((sum, s) => sum + s.max, 0) / salaries.length
      );

      trends.push({
        techStack: tech,
        averageSalary: Math.round((avgMin + avgMax) / 2),
        salaryRange: { min: avgMin, max: avgMax },
        jobCount: jobs.jobs.length,
        growthRate: calculateGrowthRate(jobs.jobs.length),
        demandLevel: categorizeDemand(jobs.jobs.length),
      });
    }
  }

  console.log(`✅ Analyzed salary trends for ${trends.length} tech stacks`);

  return {
    success: true,
    trends,
    fetchedAt: new Date(),
  };
}

/**
 * Fetch comprehensive market analysis
 */
export async function fetchMarketAnalysis() {
  console.log("📊 Fetching REAL market analysis...");

  const topTechStacks = [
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
  ];

  try {
    const jobs = await fetchLinkedInJobs(topTechStacks);
    const salaryTrends = await fetchSalaryTrends(topTechStacks);

    // If we got very little data due to rate limits, use database data
    if (jobs.count < 10) {
      console.log("⚠️  API rate limited, using database fallback");
      return await getMarketAnalysisFromDB();
    }

    // Aggregate insights
    const totalJobs = jobs.count;
    const avgSalary =
      salaryTrends.trends.length > 0
        ? Math.round(
            salaryTrends.trends.reduce((sum, t) => sum + t.averageSalary, 0) /
              salaryTrends.trends.length
          )
        : 0;

    return {
      success: true,
      marketOverview: {
        totalJobs,
        averageSalary: `$${avgSalary.toLocaleString()}`,
        topCompanies: getTopCompanies(jobs.jobs),
        hotSkills: getHotSkills(jobs.jobs),
      },
      techStacks: salaryTrends.trends,
      insights: generateInsights(jobs.jobs, salaryTrends.trends),
      emergingTech: identifyEmergingTech(jobs.jobs),
      fetchedAt: new Date(),
    };
  } catch (error) {
    console.error("❌ Market analysis error:", error.message);
    console.log("⚠️  Falling back to database data");
    return await getMarketAnalysisFromDB();
  }
}

/**
 * Get market analysis from database (fallback when APIs fail)
 */
async function getMarketAnalysisFromDB() {
  // Import here to avoid circular dependencies
  const JobSalary = (await import("../models/JobSalary.model.js")).default;

  const jobs = await JobSalary.find({ isActive: true }).limit(100);

  if (jobs.length === 0) {
    return {
      success: true,
      marketOverview: {
        totalJobs: 0,
        averageSalary: "$0",
        topCompanies: [],
        hotSkills: [],
      },
      techStacks: [],
      insights: ["No job data available yet. Please check back later."],
      emergingTech: [],
      fetchedAt: new Date(),
      source: "database",
    };
  }

  // Calculate statistics from database
  const avgSalary = Math.round(
    jobs.reduce(
      (sum, job) => sum + (job.salaryRange.min + job.salaryRange.max) / 2,
      0
    ) / jobs.length
  );

  // Group by tech stack
  const techStackData = {};
  jobs.forEach((job) => {
    if (!techStackData[job.category]) {
      techStackData[job.category] = {
        jobs: [],
        totalSalary: 0,
        count: 0,
      };
    }
    techStackData[job.category].jobs.push(job);
    techStackData[job.category].totalSalary +=
      (job.salaryRange.min + job.salaryRange.max) / 2;
    techStackData[job.category].count++;
  });

  const techStacks = Object.entries(techStackData).map(([category, data]) => ({
    techStack: category,
    jobCount: data.count,
    averageSalary: Math.round(data.totalSalary / data.count),
    growthRate: 5, // Default growth rate
    demandLevel: data.count > 20 ? "High" : data.count > 10 ? "Medium" : "Low",
  }));

  // Get unique companies and skills
  const companies = [...new Set(jobs.map((j) => j.company))];
  const topCompanies = companies
    .map((company) => ({
      company,
      openings: jobs.filter((j) => j.company === company).length,
    }))
    .sort((a, b) => b.openings - a.openings)
    .slice(0, 10);

  const allSkills = jobs.flatMap((j) => j.techStack || []);
  const hotSkills = getHotSkills(
    jobs.map((j) => ({ techStack: j.techStack || [] }))
  );

  return {
    success: true,
    marketOverview: {
      totalJobs: jobs.length,
      averageSalary: `$${avgSalary.toLocaleString()}`,
      topCompanies,
      hotSkills,
    },
    techStacks,
    insights: [
      `${jobs.length} job listings available across multiple tech stacks`,
      `Average salary: $${avgSalary.toLocaleString()}`,
      `${companies.length} companies are hiring`,
    ],
    emergingTech: techStacks.slice(0, 5).map((t) => ({
      tech: t.techStack,
      mentions: t.jobCount,
    })),
    fetchedAt: new Date(),
    source: "database",
  };
}

/**
 * Get career insights based on user profile
 */
export async function getCareerInsights(
  userSkills,
  experienceLevel,
  targetRole
) {
  console.log("💡 Generating REAL career insights...");

  try {
    // Fetch real jobs matching target role
    const jobs = await fetchLinkedInJobs([targetRole]);

    // If we got very little data, use database
    if (jobs.count < 5) {
      console.log("⚠️  API rate limited, using database fallback");
      return await getCareerInsightsFromDB(
        userSkills,
        experienceLevel,
        targetRole
      );
    }

    // Analyze required skills from real job postings
    const allRequiredSkills = jobs.jobs.flatMap((job) => job.techStack);
    const skillFrequency = countSkills(allRequiredSkills);
    const topRequiredSkills = Object.entries(skillFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill]) => skill);

    // Find skill gaps
    const userSkillsLower = userSkills.map((s) => s.toLowerCase());
    const skillGaps = topRequiredSkills.filter(
      (skill) => !userSkillsLower.includes(skill.toLowerCase())
    );

    // Calculate salary expectations
    const salariesForRole = jobs.jobs
      .filter((job) => job.salaryMin && job.salaryMax)
      .map((job) => (job.salaryMin + job.salaryMax) / 2);

    const avgSalary =
      salariesForRole.length > 0
        ? Math.round(
            salariesForRole.reduce((sum, s) => sum + s, 0) /
              salariesForRole.length
          )
        : 0;

    return {
      success: true,
      currentMarketValue: `$${avgSalary.toLocaleString()}`,
      skillsGap: skillGaps.slice(0, 5),
      recommendations: generateRecommendations(skillGaps, experienceLevel),
      learningPath: createLearningPath(skillGaps),
      salaryPotential: {
        current: `$${avgSalary.toLocaleString()}`,
        withSkills: `$${Math.round(avgSalary * 1.2).toLocaleString()}`,
        senior: `$${Math.round(avgSalary * 1.5).toLocaleString()}`,
      },
      jobOpportunities: jobs.count,
      topHiringCompanies: getTopCompanies(jobs.jobs),
    };
  } catch (error) {
    console.error("❌ Career insights error:", error.message);
    console.log("⚠️  Falling back to database data");
    return await getCareerInsightsFromDB(
      userSkills,
      experienceLevel,
      targetRole
    );
  }
}

/**
 * Get career insights from database (fallback)
 */
async function getCareerInsightsFromDB(
  userSkills,
  experienceLevel,
  targetRole
) {
  const JobSalary = (await import("../models/JobSalary.model.js")).default;

  // Find jobs matching the target role or general category
  const jobs = await JobSalary.find({
    isActive: true,
    $or: [
      { title: { $regex: targetRole, $options: "i" } },
      { category: { $regex: targetRole, $options: "i" } },
    ],
  }).limit(50);

  if (jobs.length === 0) {
    // If no specific matches, get general data
    const allJobs = await JobSalary.find({ isActive: true }).limit(50);

    if (allJobs.length === 0) {
      return {
        success: true,
        currentMarketValue: "$0",
        skillsGap: ["React", "Node.js", "TypeScript", "Docker", "AWS"],
        recommendations: generateRecommendations(
          ["React", "Node.js"],
          experienceLevel
        ),
        learningPath: createLearningPath(["React", "Node.js"]),
        salaryPotential: {
          current: "$0",
          withSkills: "$0",
          senior: "$0",
        },
        jobOpportunities: 0,
        topHiringCompanies: [],
        source: "database",
      };
    }

    return buildInsightsFromJobs(allJobs, userSkills, experienceLevel);
  }

  return buildInsightsFromJobs(jobs, userSkills, experienceLevel);
}

function buildInsightsFromJobs(jobs, userSkills, experienceLevel) {
  // Calculate average salary
  const avgSalary = Math.round(
    jobs.reduce(
      (sum, job) => sum + (job.salaryRange.min + job.salaryRange.max) / 2,
      0
    ) / jobs.length
  );

  // Get all skills from jobs
  const allSkills = jobs.flatMap((j) => j.techStack || []);
  const skillFrequency = countSkills(allSkills);
  const topSkills = Object.entries(skillFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill]) => skill);

  // Find skill gaps
  const userSkillsLower = userSkills.map((s) => s.toLowerCase());
  const skillGaps = topSkills.filter(
    (skill) => !userSkillsLower.includes(skill.toLowerCase())
  );

  // Get top companies
  const companies = [...new Set(jobs.map((j) => j.company))];
  const topCompanies = companies
    .map((company) => ({
      company,
      openings: jobs.filter((j) => j.company === company).length,
    }))
    .sort((a, b) => b.openings - a.openings)
    .slice(0, 5);

  return {
    success: true,
    currentMarketValue: `$${avgSalary.toLocaleString()}`,
    skillsGap: skillGaps.slice(0, 5),
    recommendations: generateRecommendations(skillGaps, experienceLevel),
    learningPath: createLearningPath(skillGaps),
    salaryPotential: {
      current: `$${avgSalary.toLocaleString()}`,
      withSkills: `$${Math.round(avgSalary * 1.2).toLocaleString()}`,
      senior: `$${Math.round(avgSalary * 1.5).toLocaleString()}`,
    },
    jobOpportunities: jobs.length,
    topHiringCompanies: topCompanies,
    source: "database",
  };
}

// Helper functions

function extractSalary(salaryString, type) {
  if (!salaryString) return null;

  const numbers = salaryString.match(/\d+(?:,\d{3})*(?:\.\d+)?/g);
  if (!numbers || numbers.length === 0) return null;

  const values = numbers.map((n) => parseInt(n.replace(/,/g, "")));
  return type === "min" ? Math.min(...values) : Math.max(...values);
}

function extractSalaryFromTags(tags, type) {
  const salaryTag = tags.find((tag) => tag.includes("k") || tag.includes("$"));
  if (!salaryTag) return null;

  const numbers = salaryTag.match(/\d+/g);
  if (!numbers) return null;

  const value = parseInt(numbers[0]) * 1000;
  return type === "min" ? value : value + 20000;
}

function extractTechStack(text) {
  const techKeywords = [
    "React",
    "Vue",
    "Angular",
    "Node.js",
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "AWS",
    "Azure",
    "Docker",
    "Kubernetes",
    "MongoDB",
    "PostgreSQL",
    "MySQL",
    "Git",
    "REST",
    "GraphQL",
    "Redis",
    "Kafka",
    "Jenkins",
    "CI/CD",
  ];

  return techKeywords.filter((tech) =>
    text.toLowerCase().includes(tech.toLowerCase())
  );
}

function categorizeExperience(title) {
  const titleLower = title.toLowerCase();
  if (
    titleLower.includes("senior") ||
    titleLower.includes("lead") ||
    titleLower.includes("principal")
  ) {
    return "Senior";
  } else if (
    titleLower.includes("junior") ||
    titleLower.includes("entry") ||
    titleLower.includes("graduate")
  ) {
    return "Entry";
  }
  return "Mid";
}

function removeDuplicates(jobs) {
  const seen = new Set();
  return jobs.filter((job) => {
    const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function calculateGrowthRate(jobCount) {
  if (jobCount > 50) return 15;
  if (jobCount > 30) return 10;
  if (jobCount > 10) return 5;
  return 3;
}

function categorizeDemand(jobCount) {
  if (jobCount > 50) return "Very High";
  if (jobCount > 30) return "High";
  if (jobCount > 10) return "Medium";
  return "Low";
}

function getTopCompanies(jobs) {
  const companyCount = {};
  jobs.forEach((job) => {
    companyCount[job.company] = (companyCount[job.company] || 0) + 1;
  });

  return Object.entries(companyCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([company, count]) => ({ company, openings: count }));
}

function getHotSkills(jobs) {
  const allSkills = jobs.flatMap((job) => job.techStack);
  const skillCount = countSkills(allSkills);

  return Object.entries(skillCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, mentions: count }));
}

function countSkills(skills) {
  const count = {};
  skills.forEach((skill) => {
    count[skill] = (count[skill] || 0) + 1;
  });
  return count;
}

function generateInsights(jobs, trends) {
  const insights = [];

  if (trends.length > 0) {
    const topTrend = trends[0];
    insights.push(
      `${
        topTrend.techStack
      } shows ${topTrend.demandLevel.toLowerCase()} demand with ${
        topTrend.jobCount
      } openings`
    );
  }

  const remoteJobs = jobs.filter((job) =>
    job.location.toLowerCase().includes("remote")
  );
  if (remoteJobs.length > 0) {
    insights.push(
      `${Math.round(
        (remoteJobs.length / jobs.length) * 100
      )}% of jobs offer remote work`
    );
  }

  const companiesHiring = new Set(jobs.map((job) => job.company)).size;
  insights.push(`${companiesHiring} companies are actively hiring right now`);

  return insights;
}

function identifyEmergingTech(jobs) {
  const recentJobs = jobs.filter((job) => {
    const daysSince =
      (Date.now() - new Date(job.postedDate).getTime()) / (1000 * 60 * 60 * 24);
    return daysSince <= 7;
  });

  const techCount = countSkills(recentJobs.flatMap((job) => job.techStack));

  return Object.entries(techCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tech, count]) => ({ tech, mentions: count }));
}

function generateRecommendations(skillGaps, experienceLevel) {
  const recommendations = [];

  if (skillGaps.length > 0) {
    recommendations.push(
      `Focus on learning ${skillGaps
        .slice(0, 3)
        .join(", ")} to match market demand`
    );
  }

  if (experienceLevel === "Entry") {
    recommendations.push("Build portfolio projects showcasing your skills");
    recommendations.push("Contribute to open source projects");
  } else if (experienceLevel === "Mid") {
    recommendations.push("Consider specializing in a high-demand technology");
    recommendations.push("Mentor junior developers to build leadership skills");
  } else {
    recommendations.push("Focus on system design and architecture skills");
    recommendations.push("Consider leadership or architect roles");
  }

  return recommendations;
}

function createLearningPath(skillGaps) {
  const paths = {
    React: [
      "JavaScript fundamentals",
      "React basics",
      "React Hooks",
      "State management",
      "Next.js",
    ],
    "Node.js": [
      "JavaScript ES6+",
      "Express.js",
      "REST APIs",
      "Database integration",
      "Authentication",
    ],
    Python: [
      "Python basics",
      "Data structures",
      "Django/Flask",
      "Data analysis",
      "Machine learning",
    ],
    AWS: [
      "Cloud fundamentals",
      "EC2 & S3",
      "Lambda functions",
      "API Gateway",
      "DevOps practices",
    ],
    Docker: [
      "Container basics",
      "Dockerfile",
      "Docker Compose",
      "Kubernetes",
      "CI/CD integration",
    ],
  };

  return skillGaps.slice(0, 3).map((skill) => ({
    skill,
    steps: paths[skill] || [
      `${skill} fundamentals`,
      `${skill} intermediate`,
      `${skill} advanced`,
    ],
  }));
}
