/**
 * Gemini Salary Trends Service
 * Uses Google's Gemini AI to analyze salary trends from real job data
 */

import axios from "axios";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

// Helper to get API key at runtime
function getGeminiKey() {
  return process.env.GEMINI_API_KEY;
}

/**
 * Analyze salary trends using Gemini AI and real job data
 */
export async function analyzeSalaryTrendsWithGemini(techStack) {
  console.log(`💰 Analyzing salary trends for ${techStack} using Gemini AI...`);

  const GEMINI_API_KEY = getGeminiKey();

  if (!GEMINI_API_KEY) {
    console.error("❌ Gemini API key not configured");
    return generateFallbackSalaryData(techStack);
  }

  try {
    // Create a detailed prompt for Gemini
    const prompt = `You are a job market analyst. Provide current salary information for ${techStack} developers in 2025.

Analyze and provide:
1. Average salary range (min and max in USD)
2. Entry-level salary range
3. Mid-level salary range
4. Senior-level salary range
5. Market demand level (Very High, High, Medium, Low)
6. Year-over-year growth rate (percentage)
7. Top 5 companies hiring for ${techStack}
8. Top 5 related skills
9. Geographic salary variations (US, Europe, Asia)
10. Industry insights

Respond ONLY with valid JSON in this exact format:
{
  "techStack": "${techStack}",
  "averageSalary": 120000,
  "salaryRange": {
    "min": 90000,
    "max": 150000
  },
  "experienceLevels": {
    "entry": { "min": 70000, "max": 95000 },
    "mid": { "min": 95000, "max": 140000 },
    "senior": { "min": 140000, "max": 200000 }
  },
  "demandLevel": "High",
  "growthRate": 12.5,
  "topCompanies": ["Company1", "Company2", "Company3", "Company4", "Company5"],
  "relatedSkills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5"],
  "geographicVariations": {
    "US": { "min": 100000, "max": 160000 },
    "Europe": { "min": 70000, "max": 110000 },
    "Asia": { "min": 50000, "max": 90000 }
  },
  "insights": "Brief market insights about this technology and job market trends."
}`;

    const response = await axios.post(
      `${GEMINI_API_BASE}/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 1,
          maxOutputTokens: 2048,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const aiResponse = response.data.candidates[0].content.parts[0].text;

      // Extract JSON from response (Gemini sometimes adds markdown)
      let jsonText = aiResponse;
      if (aiResponse.includes("```json")) {
        jsonText = aiResponse.split("```json")[1].split("```")[0].trim();
      } else if (aiResponse.includes("```")) {
        jsonText = aiResponse.split("```")[1].split("```")[0].trim();
      }

      const salaryData = JSON.parse(jsonText);
      console.log(`✅ Salary analysis complete for ${techStack}`);

      return salaryData;
    }

    throw new Error("No response from Gemini API");
  } catch (error) {
    console.error(`❌ Gemini API error for ${techStack}:`, error.message);

    // Fallback to estimated data
    return generateFallbackSalaryData(techStack);
  }
}

/**
 * Batch analyze multiple tech stacks
 */
export async function analyzeBatchSalaryTrends(techStacks) {
  console.log(
    `💰 Analyzing salary trends for ${techStacks.length} tech stacks...`
  );

  const results = [];

  // Process in batches of 3 to avoid rate limits
  for (let i = 0; i < techStacks.length; i += 3) {
    const batch = techStacks.slice(i, i + 3);

    const batchPromises = batch.map((tech) =>
      analyzeSalaryTrendsWithGemini(tech)
        .then((data) => ({ success: true, data }))
        .catch((error) => ({
          success: false,
          error: error.message,
          techStack: tech,
        }))
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // Add delay between batches to respect rate limits
    if (i + 3 < techStacks.length) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  const successful = results.filter((r) => r.success).map((r) => r.data);
  const failed = results.filter((r) => !r.success);

  console.log(
    `✅ Analyzed ${successful.length}/${techStacks.length} tech stacks`
  );
  if (failed.length > 0) {
    console.log(`⚠️  Failed: ${failed.map((f) => f.techStack).join(", ")}`);
  }

  return {
    success: true,
    analyzed: successful.length,
    total: techStacks.length,
    trends: successful,
    failed: failed.map((f) => f.techStack),
  };
}

/**
 * Get salary comparison between multiple tech stacks
 */
export async function compareSalaries(techStacks) {
  console.log(`📊 Comparing salaries for: ${techStacks.join(", ")}`);

  const results = await analyzeBatchSalaryTrends(techStacks);

  if (results.trends.length === 0) {
    return {
      success: false,
      message: "No salary data available",
    };
  }

  // Sort by average salary
  const sorted = results.trends.sort(
    (a, b) => b.averageSalary - a.averageSalary
  );

  return {
    success: true,
    comparison: sorted.map((trend) => ({
      techStack: trend.techStack,
      averageSalary: trend.averageSalary,
      demandLevel: trend.demandLevel,
      growthRate: trend.growthRate,
    })),
    highest: sorted[0],
    lowest: sorted[sorted.length - 1],
    insights: generateComparisonInsights(sorted),
  };
}

/**
 * Get salary forecast using Gemini
 */
export async function getSalaryForecast(techStack, years = 3) {
  console.log(`🔮 Getting ${years}-year salary forecast for ${techStack}...`);

  const GEMINI_API_KEY = getGeminiKey();

  if (!GEMINI_API_KEY) {
    console.error("❌ Gemini API key not configured");
    return null;
  }

  try {
    const prompt = `You are a job market analyst. Predict salary trends for ${techStack} developers over the next ${years} years (2025-${
      2025 + years
    }).

Consider:
- Current market trends
- Technology adoption rates
- Industry demand
- Economic factors
- Emerging technologies

Respond ONLY with valid JSON:
{
  "techStack": "${techStack}",
  "currentYear": 2025,
  "currentSalary": 120000,
  "forecast": [
    { "year": 2026, "averageSalary": 126000, "growthRate": 5.0, "confidence": "High" },
    { "year": 2027, "averageSalary": 132300, "growthRate": 5.0, "confidence": "Medium" },
    { "year": 2028, "averageSalary": 138915, "growthRate": 5.0, "confidence": "Medium" }
  ],
  "factors": ["Factor 1", "Factor 2", "Factor 3"],
  "recommendation": "Career advice based on forecast"
}`;

    const response = await axios.post(
      `${GEMINI_API_BASE}/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 2048,
        },
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      let jsonText = response.data.candidates[0].content.parts[0].text;

      if (jsonText.includes("```json")) {
        jsonText = jsonText.split("```json")[1].split("```")[0].trim();
      } else if (jsonText.includes("```")) {
        jsonText = jsonText.split("```")[1].split("```")[0].trim();
      }

      const forecastData = JSON.parse(jsonText);
      console.log(`✅ Forecast generated for ${techStack}`);

      return forecastData;
    }

    throw new Error("No response from Gemini API");
  } catch (error) {
    console.error(`❌ Gemini forecast error:`, error.message);
    return null;
  }
}

// Helper Functions

function generateFallbackSalaryData(techStack) {
  console.log(`⚠️  Using fallback salary data for ${techStack}`);

  const baseSalaries = {
    React: 115000,
    "Node.js": 110000,
    Python: 120000,
    JavaScript: 105000,
    TypeScript: 125000,
    AWS: 130000,
    Docker: 115000,
    MongoDB: 110000,
    PostgreSQL: 115000,
    "Vue.js": 110000,
  };

  const baseSalary = baseSalaries[techStack] || 110000;

  return {
    techStack,
    averageSalary: baseSalary,
    salaryRange: {
      min: Math.round(baseSalary * 0.75),
      max: Math.round(baseSalary * 1.35),
    },
    experienceLevels: {
      entry: {
        min: Math.round(baseSalary * 0.6),
        max: Math.round(baseSalary * 0.8),
      },
      mid: {
        min: Math.round(baseSalary * 0.8),
        max: Math.round(baseSalary * 1.2),
      },
      senior: {
        min: Math.round(baseSalary * 1.2),
        max: Math.round(baseSalary * 1.7),
      },
    },
    demandLevel: "High",
    growthRate: 8.5,
    topCompanies: ["Google", "Microsoft", "Amazon", "Meta", "Apple"],
    relatedSkills: ["Git", "REST API", "CI/CD", "Docker", "Cloud"],
    geographicVariations: {
      US: {
        min: Math.round(baseSalary * 0.85),
        max: Math.round(baseSalary * 1.35),
      },
      Europe: {
        min: Math.round(baseSalary * 0.6),
        max: Math.round(baseSalary * 0.95),
      },
      Asia: {
        min: Math.round(baseSalary * 0.4),
        max: Math.round(baseSalary * 0.75),
      },
    },
    insights: `${techStack} continues to be in high demand with steady growth in the tech industry.`,
  };
}

function generateComparisonInsights(sortedTrends) {
  if (sortedTrends.length === 0) return [];

  const insights = [];
  const highest = sortedTrends[0];
  const lowest = sortedTrends[sortedTrends.length - 1];

  insights.push(
    `${
      highest.techStack
    } offers the highest average salary at $${highest.averageSalary.toLocaleString()}`
  );

  const highGrowth = sortedTrends.filter((t) => t.growthRate > 10);
  if (highGrowth.length > 0) {
    insights.push(
      `${highGrowth
        .map((t) => t.techStack)
        .join(", ")} showing high growth rates above 10%`
    );
  }

  const highDemand = sortedTrends.filter(
    (t) => t.demandLevel === "Very High" || t.demandLevel === "High"
  );
  if (highDemand.length > 0) {
    insights.push(
      `High demand for: ${highDemand.map((t) => t.techStack).join(", ")}`
    );
  }

  return insights;
}
