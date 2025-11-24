/**
 * Fetch REAL job postings from free APIs
 * Sources: Remotive, Arbeitnow, JSearch (free tier)
 */

import axios from "axios";

/**
 * Fetch jobs from Remotive API (100% free, no key needed)
 * https://remotive.com/api/remote-jobs
 */
export async function fetchRemotiveJobs(category = "software-dev", limit = 10) {
  try {
    console.log(`📡 Fetching real jobs from Remotive API...`);

    const response = await axios.get("https://remotive.com/api/remote-jobs", {
      params: {
        category: category,
        limit: limit,
      },
      timeout: 10000,
    });

    if (response.data && response.data.jobs) {
      const jobs = response.data.jobs.slice(0, limit).map((job) => ({
        title: job.title,
        company: job.company_name,
        location: job.candidate_required_location || "Remote",
        description: job.description,
        url: job.url,
        applyUrl: job.url,
        salary: job.salary || null,
        jobType: job.job_type || "Full-time",
        category: job.category,
        publishedAt: new Date(job.publication_date),
        tags: job.tags || [],
        companyLogo: job.company_logo || null,
      }));

      console.log(`✅ Fetched ${jobs.length} jobs from Remotive`);
      return jobs;
    }

    return [];
  } catch (error) {
    console.error(`❌ Remotive API error:`, error.message);
    return [];
  }
}

/**
 * Fetch jobs from Arbeitnow API (100% free, no key needed)
 * https://arbeitnow.com/api
 */
export async function fetchArbeitnowJobs(query = "developer", limit = 10) {
  try {
    console.log(`📡 Fetching real jobs from Arbeitnow API...`);

    const response = await axios.get(
      "https://www.arbeitnow.com/api/job-board-api",
      {
        timeout: 10000,
      }
    );

    if (response.data && response.data.data) {
      const jobs = response.data.data
        .filter((job) => {
          const title = job.title.toLowerCase();
          const description = (job.description || "").toLowerCase();
          return (
            title.includes(query.toLowerCase()) ||
            description.includes(query.toLowerCase())
          );
        })
        .slice(0, limit)
        .map((job) => ({
          title: job.title,
          company: job.company_name,
          location: job.location || "Remote",
          description: job.description,
          url: job.url,
          applyUrl: job.url,
          salary: null,
          jobType: job.job_types?.[0] || "Full-time",
          category: "Software Development",
          publishedAt: new Date(job.created_at),
          tags: job.tags || [],
          companyLogo: null,
        }));

      console.log(`✅ Fetched ${jobs.length} jobs from Arbeitnow`);
      return jobs;
    }

    return [];
  } catch (error) {
    console.error(`❌ Arbeitnow API error:`, error.message);
    return [];
  }
}

/**
 * Check if a job was posted today (within last 24 hours)
 */
function isPostedToday(publishedAt) {
  const jobDate = new Date(publishedAt);
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  return jobDate >= yesterday && jobDate <= now;
}

/**
 * Fetch jobs from multiple free sources and combine results
 * Filters to only return jobs posted TODAY (within last 24 hours)
 */
export async function fetchRealJobs(
  queries = ["developer", "engineer", "programmer"],
  limit = 20
) {
  console.log(
    `🔍 Fetching REAL job postings from multiple free APIs (TODAY ONLY)...`
  );

  const allJobs = [];

  try {
    // Fetch from Remotive (software development jobs)
    // Note: Request more jobs since we'll filter by date
    const remotiveJobs = await fetchRemotiveJobs("software-dev", limit * 3);
    allJobs.push(...remotiveJobs);

    // Fetch from Arbeitnow
    for (const query of queries) {
      if (allJobs.length >= limit * 3) break;

      const arbeitnowJobs = await fetchArbeitnowJobs(query, 10);
      allJobs.push(...arbeitnowJobs);

      // Add small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Remove duplicates based on URL
    const uniqueJobs = allJobs.filter(
      (job, index, self) => index === self.findIndex((j) => j.url === job.url)
    );

    console.log(`✅ Total unique jobs fetched: ${uniqueJobs.length}`);

    // Filter to only include jobs posted TODAY (within last 24 hours)
    const todayJobs = uniqueJobs.filter((job) => {
      const isToday = isPostedToday(job.publishedAt);
      if (!isToday) {
        console.log(
          `⏭️  Skipping old job: "${
            job.title
          }" (posted ${job.publishedAt.toDateString()})`
        );
      }
      return isToday;
    });

    console.log(
      `📅 Jobs posted TODAY: ${todayJobs.length} out of ${uniqueJobs.length}`
    );

    return todayJobs.slice(0, limit);
  } catch (error) {
    console.error(`❌ Error fetching real jobs:`, error.message);
    return allJobs
      .filter((job) => isPostedToday(job.publishedAt))
      .slice(0, limit);
  }
}

/**
 * Categorize job based on title and description
 */
export function categorizeRealJob(title, description = "") {
  const text = (title + " " + description).toLowerCase();

  if (text.match(/\b(frontend|react|vue|angular)\b/)) return "Frontend";
  if (text.match(/\b(backend|api|server|node)\b/)) return "Backend";
  if (text.match(/\b(full stack|fullstack)\b/)) return "Full Stack";
  if (text.match(/\b(data scientist|data science)\b/)) return "Data Science";
  if (text.match(/\b(machine learning|ml|ai|artificial intelligence)\b/))
    return "AI/ML";
  if (text.match(/\b(devops|sre|site reliability)\b/)) return "DevOps";
  if (text.match(/\b(cloud|aws|azure|gcp)\b/)) return "Cloud Computing";
  if (text.match(/\b(mobile|ios|android|react native)\b/))
    return "Mobile Development";
  if (text.match(/\b(security|cybersecurity)\b/)) return "Cybersecurity";
  if (text.match(/\b(qa|test|quality)\b/)) return "QA/Testing";
  if (text.match(/\b(ui|ux|design)\b/)) return "UI/UX Design";

  return "Software Development";
}

/**
 * Extract experience level from job title/description
 */
export function extractExperienceLevel(title, description = "") {
  const text = (title + " " + description).toLowerCase();

  if (text.includes("senior") || text.includes("sr.") || text.includes("lead"))
    return "Senior";
  if (text.includes("junior") || text.includes("jr.")) return "Junior";
  if (text.includes("entry") || text.includes("graduate")) return "Entry";
  if (text.includes("principal") || text.includes("staff")) return "Principal";

  return "Mid";
}

/**
 * Extract salary range from job description (if available)
 */
export function extractSalary(salary, description = "") {
  if (salary) {
    // Parse salary string like "$100k-$150k" or "100000-150000"
    const numbers = salary.match(/\d+/g);
    if (numbers && numbers.length >= 2) {
      return {
        min: parseInt(numbers[0]) * (numbers[0].length <= 3 ? 1000 : 1),
        max: parseInt(numbers[1]) * (numbers[1].length <= 3 ? 1000 : 1),
      };
    }
  }

  // Default salary ranges based on common patterns
  const text = (salary || description).toLowerCase();

  if (text.includes("senior") || text.includes("lead")) {
    return { min: 120000, max: 180000 };
  } else if (text.includes("junior") || text.includes("entry")) {
    return { min: 70000, max: 100000 };
  }

  return { min: 90000, max: 140000 }; // Default mid-level
}
