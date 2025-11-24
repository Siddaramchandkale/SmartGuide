/**
 * FREE Mock Job Data Service
 * Simulates realistic job listings without OpenAI API calls
 */

/**
 * Generate realistic mock LinkedIn jobs
 */
export const fetchLinkedInJobs = async (
  jobTitle,
  location = "United States",
  count = 10
) => {
  console.log(`🆓 Using FREE mock data for: ${jobTitle} (${count} jobs)`);

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  const today = new Date();
  const companies = [
    "Google",
    "Microsoft",
    "Amazon",
    "Meta",
    "Apple",
    "Netflix",
    "Tesla",
    "Uber",
    "Airbnb",
    "Spotify",
    "Adobe",
    "Salesforce",
    "Oracle",
    "IBM",
    "Intel",
    "NVIDIA",
    "PayPal",
    "Twitter",
    "LinkedIn",
    "Stripe",
    "Shopify",
    "GitHub",
    "Zoom",
    "Slack",
  ];

  const cities = [
    "San Francisco, CA",
    "New York, NY",
    "Seattle, WA",
    "Austin, TX",
    "Boston, MA",
    "Denver, CO",
    "Remote",
    "Los Angeles, CA",
    "Chicago, IL",
    "Portland, OR",
    "Atlanta, GA",
    "Miami, FL",
  ];

  const experienceLevels = [
    "Entry Level",
    "Mid Level",
    "Senior",
    "Lead",
    "Principal",
  ];

  const techStacks = {
    "Software Engineer": [
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js",
      "Python",
      "AWS",
      "Docker",
      "Kubernetes",
    ],
    "Frontend Developer": [
      "React",
      "TypeScript",
      "JavaScript",
      "CSS",
      "HTML",
      "Redux",
      "Next.js",
      "Tailwind",
    ],
    "Backend Developer": [
      "Node.js",
      "Python",
      "Java",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "AWS",
      "Docker",
    ],
    "Full Stack Developer": [
      "JavaScript",
      "React",
      "Node.js",
      "TypeScript",
      "MongoDB",
      "AWS",
      "Docker",
      "GraphQL",
    ],
    "Data Scientist": [
      "Python",
      "SQL",
      "TensorFlow",
      "PyTorch",
      "Pandas",
      "NumPy",
      "Machine Learning",
      "Statistics",
    ],
    "DevOps Engineer": [
      "AWS",
      "Docker",
      "Kubernetes",
      "Terraform",
      "Jenkins",
      "Python",
      "Linux",
      "CI/CD",
    ],
    "Mobile Developer": [
      "React Native",
      "Swift",
      "Kotlin",
      "iOS",
      "Android",
      "TypeScript",
      "Firebase",
      "REST API",
    ],
  };

  const baseSalaries = {
    "Entry Level": { min: 70000, max: 95000 },
    "Mid Level": { min: 95000, max: 140000 },
    Senior: { min: 140000, max: 200000 },
    Lead: { min: 180000, max: 250000 },
    Principal: { min: 220000, max: 320000 },
  };

  const jobs = [];

  for (let i = 0; i < count; i++) {
    const company = companies[Math.floor(Math.random() * companies.length)];
    const location = cities[Math.floor(Math.random() * cities.length)];
    const experienceLevel =
      experienceLevels[Math.floor(Math.random() * experienceLevels.length)];
    const salaryBase = baseSalaries[experienceLevel];
    const salaryVariation = Math.floor(Math.random() * 20000) - 10000;

    const stack = techStacks[jobTitle] || [
      "JavaScript",
      "React",
      "Node.js",
      "AWS",
      "Docker",
      "TypeScript",
    ];

    // Random posted date (last 3 days)
    const postedDate = new Date(today);
    postedDate.setDate(today.getDate() - Math.floor(Math.random() * 3));

    jobs.push({
      company,
      title: `${experienceLevel} ${jobTitle}`,
      location,
      salaryMin: salaryBase.min + salaryVariation,
      salaryMax: salaryBase.max + salaryVariation,
      experienceLevel,
      techStack: stack,
      description: `Join ${company}'s team as a ${experienceLevel} ${jobTitle}. Work on cutting-edge projects with modern technology stack. Collaborate with talented engineers and make an impact on millions of users.`,
      employmentType: "Full-time",
      postedDate: postedDate.toISOString().split("T")[0],
    });
  }

  return jobs;
};

/**
 * Generate realistic salary trends
 */
export const fetchSalaryTrends = async (
  techStack,
  experienceLevel = "Mid Level"
) => {
  console.log(
    `🆓 Using FREE mock data for salary trends: ${techStack} (${experienceLevel})`
  );

  await new Promise((resolve) => setTimeout(resolve, 500));

  const baseSalaries = {
    "Entry Level": { min: 70000, max: 95000, avg: 82000 },
    "Mid Level": { min: 95000, max: 140000, avg: 117000 },
    Senior: { min: 140000, max: 200000, avg: 170000 },
    Lead: { min: 180000, max: 250000, avg: 215000 },
    Principal: { min: 220000, max: 320000, avg: 270000 },
  };

  const salary = baseSalaries[experienceLevel] || baseSalaries["Mid Level"];

  const topCompanies = [
    { name: "Google", salary: Math.round(salary.avg * 1.3) },
    { name: "Meta", salary: Math.round(salary.avg * 1.25) },
    { name: "Amazon", salary: Math.round(salary.avg * 1.2) },
    { name: "Microsoft", salary: Math.round(salary.avg * 1.18) },
    { name: "Apple", salary: Math.round(salary.avg * 1.15) },
  ];

  const relatedSkills = [
    "TypeScript",
    "Docker",
    "Kubernetes",
    "AWS",
    "React",
    "Node.js",
    "Python",
    "GraphQL",
  ];

  const cities = [
    { city: "San Francisco, CA", averageSalary: Math.round(salary.avg * 1.3) },
    { city: "New York, NY", averageSalary: Math.round(salary.avg * 1.2) },
    { city: "Seattle, WA", averageSalary: Math.round(salary.avg * 1.15) },
  ];

  // Convert USD to INR (1 USD = 83 INR)
  const USD_TO_INR = 83;

  return {
    techStack,
    experienceLevel,
    salaryRange: {
      min: Math.round(salary.min * USD_TO_INR),
      max: Math.round(salary.max * USD_TO_INR),
      currency: "INR",
    },
    averageSalary: Math.round(salary.avg * USD_TO_INR),
    topCompanies,
    trend: {
      direction: "increasing",
      percentage: 8.5,
      description: "Growing demand in the market",
    },
    marketDemand: "High",
    insights: [
      `${techStack} developers are in high demand across all experience levels`,
      "Remote work opportunities increasing salary competitiveness",
      "Companies actively hiring for cloud and modern web technologies",
    ],
    relatedSkills: relatedSkills.filter(() => Math.random() > 0.5).slice(0, 5),
    geographicBreakdown: cities,
    lastUpdated: new Date().toISOString(),
  };
};

/**
 * Generate market analysis
 */
export const fetchMarketAnalysis = async () => {
  console.log("🆓 Using FREE mock data for market analysis");

  await new Promise((resolve) => setTimeout(resolve, 800));

  const techStacks = [
    {
      name: "JavaScript",
      demand: "High",
      averageSalary: 125000,
      growth: 15.2,
      topIndustries: ["Tech", "Finance", "Healthcare"],
      jobOpenings: 45000,
    },
    {
      name: "Python",
      demand: "High",
      averageSalary: 130000,
      growth: 18.5,
      topIndustries: ["AI/ML", "Data Science", "Backend"],
      jobOpenings: 42000,
    },
    {
      name: "React",
      demand: "High",
      averageSalary: 120000,
      growth: 20.1,
      topIndustries: ["Tech", "E-commerce", "SaaS"],
      jobOpenings: 38000,
    },
    {
      name: "Node.js",
      demand: "High",
      averageSalary: 118000,
      growth: 16.8,
      topIndustries: ["Backend", "Microservices", "API"],
      jobOpenings: 35000,
    },
    {
      name: "TypeScript",
      demand: "High",
      averageSalary: 128000,
      growth: 25.3,
      topIndustries: ["Enterprise", "Startups", "Tech"],
      jobOpenings: 32000,
    },
    {
      name: "AWS",
      demand: "High",
      averageSalary: 145000,
      growth: 22.7,
      topIndustries: ["Cloud", "DevOps", "Infrastructure"],
      jobOpenings: 40000,
    },
    {
      name: "Docker",
      demand: "High",
      averageSalary: 135000,
      growth: 19.4,
      topIndustries: ["DevOps", "Cloud", "Containers"],
      jobOpenings: 28000,
    },
    {
      name: "Kubernetes",
      demand: "High",
      averageSalary: 150000,
      growth: 28.9,
      topIndustries: ["Cloud Native", "DevOps", "Scale"],
      jobOpenings: 25000,
    },
    {
      name: "Machine Learning",
      demand: "High",
      averageSalary: 160000,
      growth: 32.5,
      topIndustries: ["AI", "Data Science", "Research"],
      jobOpenings: 22000,
    },
    {
      name: "Java",
      demand: "Medium",
      averageSalary: 115000,
      growth: 8.2,
      topIndustries: ["Enterprise", "Finance", "Android"],
      jobOpenings: 30000,
    },
  ];

  return {
    marketOverview: {
      totalJobs: 250000,
      averageSalary: 135000,
      growthRate: 12.5,
      lastUpdated: new Date().toISOString(),
    },
    techStacks,
    insights: [
      "AI and Machine Learning roles seeing 25%+ salary increase",
      "Remote work expanding geographic salary parity",
      "Cloud skills (AWS, Azure, GCP) commanding premium salaries",
      "Full-stack developers with modern frameworks in highest demand",
    ],
    emergingTech: ["WebAssembly", "Edge Computing", "Rust", "Go", "Deno"],
    decliningSkills: ["jQuery", "AngularJS", "PHP 5", "CoffeeScript"],
  };
};

/**
 * Generate career insights
 */
export const getCareerInsights = async (
  userSkills,
  experienceLevel,
  targetRole
) => {
  console.log(
    `🆓 Using FREE mock data for career insights: ${userSkills.join(", ")}`
  );

  await new Promise((resolve) => setTimeout(resolve, 700));

  const skillsDatabase = {
    TypeScript: { importance: "High", timeToLearn: "2-3 months" },
    AWS: { importance: "High", timeToLearn: "3-4 months" },
    Docker: { importance: "High", timeToLearn: "1-2 months" },
    Kubernetes: { importance: "Medium", timeToLearn: "3-4 months" },
    GraphQL: { importance: "Medium", timeToLearn: "1-2 months" },
    "Next.js": { importance: "Medium", timeToLearn: "1 month" },
  };

  const missingSkills = Object.entries(skillsDatabase)
    .filter(
      ([skill]) =>
        !userSkills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())
    )
    .map(([skill, data]) => ({ skill, ...data }))
    .slice(0, 4);

  const baseSalary =
    experienceLevel === "Entry Level"
      ? 80000
      : experienceLevel === "Mid Level"
      ? 110000
      : experienceLevel === "Senior"
      ? 160000
      : 120000;

  return {
    currentMarketValue: {
      salaryRange: { min: baseSalary, max: baseSalary + 30000 },
      marketability: missingSkills.length > 3 ? "Medium" : "High",
    },
    skillsGap: missingSkills,
    potentialSalary: {
      salaryRange: {
        min: Math.round(baseSalary * 1.3),
        max: Math.round((baseSalary + 30000) * 1.4),
      },
      increase: "35%",
    },
    learningPath: missingSkills.map((skill, index) => ({
      order: index + 1,
      skill: skill.skill,
      reason:
        skill.importance === "High"
          ? "Critical for modern development and high-paying roles"
          : "Valuable skill that increases marketability",
    })),
    timeToTarget: "6-9 months with focused learning",
    topCompanies: ["Google", "Microsoft", "Amazon", "Meta", "Apple"],
    recommendations: [
      "Focus on cloud certifications (AWS/Azure)",
      "Build portfolio with modern tech stack",
      "Contribute to open source projects",
      "Network with industry professionals",
    ],
  };
};

export default {
  fetchLinkedInJobs,
  fetchSalaryTrends,
  fetchMarketAnalysis,
  getCareerInsights,
};
