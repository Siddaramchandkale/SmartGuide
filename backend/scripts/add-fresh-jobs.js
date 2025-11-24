/**
 * Populate database with sample latest jobs
 * This creates fresh job listings with today's date
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import JobSalary from "../models/JobSalary.model.js";

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI);

// Currency conversion: USD to INR
const USD_TO_INR = 83;

console.log("🚀 Adding fresh sample jobs to database...\n");

const sampleJobs = [
  // Software Engineering
  {
    jobTitle: "Senior Full Stack Engineer",
    category: "Full Stack",
    company: { name: "TechCorp", industry: "Technology", size: "500-1000" },
    location: { country: "United States", city: "San Francisco", remote: true },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 140000 * USD_TO_INR,
      max: 200000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["React", "Node.js", "TypeScript", "AWS", "PostgreSQL"],
    requirements: [
      "5+ years experience",
      "Strong system design skills",
      "Experience with microservices",
    ],
    benefits: ["Health Insurance", "401k", "Remote Work", "Unlimited PTO"],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  {
    jobTitle: "Frontend React Developer",
    category: "Frontend",
    company: { name: "StartupXYZ", industry: "FinTech", size: "50-100" },
    location: { country: "United States", city: "New York", remote: true },
    experienceLevel: "Mid",
    employmentType: "Full-time",
    salaryRange: {
      min: 110000 * USD_TO_INR,
      max: 150000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["React", "Redux", "TypeScript", "Tailwind CSS", "Jest"],
    requirements: [
      "3+ years React experience",
      "Strong CSS skills",
      "Experience with state management",
    ],
    benefits: ["Health Insurance", "Stock Options", "Remote Work"],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  {
    jobTitle: "Backend Node.js Engineer",
    category: "Backend",
    company: {
      name: "CloudSolutions Inc",
      industry: "Cloud Services",
      size: "200-500",
    },
    location: { country: "United States", city: "Austin", remote: true },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 130000 * USD_TO_INR,
      max: 180000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["Node.js", "Express", "MongoDB", "Redis", "Docker"],
    requirements: [
      "4+ years backend experience",
      "Microservices architecture",
      "RESTful API design",
    ],
    benefits: [
      "Health Insurance",
      "401k Match",
      "Remote Work",
      "Learning Budget",
    ],
    trending: false,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  // Data Science & AI
  {
    jobTitle: "Machine Learning Engineer",
    category: "AI/ML",
    company: {
      name: "AI Innovations",
      industry: "Artificial Intelligence",
      size: "100-200",
    },
    location: { country: "United States", city: "Seattle", remote: true },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 150000 * USD_TO_INR,
      max: 220000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["Python", "TensorFlow", "PyTorch", "Kubernetes", "MLOps"],
    requirements: [
      "PhD or 5+ years experience",
      "Deep learning expertise",
      "Model deployment experience",
    ],
    benefits: [
      "Health Insurance",
      "Stock Options",
      "Remote Work",
      "Conference Budget",
    ],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  {
    jobTitle: "Data Scientist",
    category: "Data Science",
    company: {
      name: "DataDriven Corp",
      industry: "Analytics",
      size: "300-500",
    },
    location: { country: "United States", city: "Boston", remote: false },
    experienceLevel: "Mid",
    employmentType: "Full-time",
    salaryRange: {
      min: 120000 * USD_TO_INR,
      max: 160000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["Python", "R", "SQL", "Tableau", "Scikit-learn"],
    requirements: [
      "3+ years experience",
      "Statistical modeling",
      "Data visualization skills",
    ],
    benefits: ["Health Insurance", "401k", "Gym Membership"],
    trending: false,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  // DevOps & Cloud
  {
    jobTitle: "Senior DevOps Engineer",
    category: "DevOps",
    company: {
      name: "CloudNative Systems",
      industry: "Infrastructure",
      size: "500-1000",
    },
    location: { country: "United States", city: "Denver", remote: true },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 135000 * USD_TO_INR,
      max: 190000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["AWS", "Kubernetes", "Terraform", "Jenkins", "Python"],
    requirements: [
      "5+ years DevOps experience",
      "Strong automation skills",
      "CI/CD expertise",
    ],
    benefits: [
      "Health Insurance",
      "401k",
      "Remote Work",
      "Equipment Allowance",
    ],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  {
    jobTitle: "Cloud Architect",
    category: "Cloud Computing",
    company: {
      name: "Enterprise Cloud Solutions",
      industry: "Technology",
      size: "1000+",
    },
    location: { country: "United States", city: "Chicago", remote: true },
    experienceLevel: "Lead",
    employmentType: "Full-time",
    salaryRange: {
      min: 160000 * USD_TO_INR,
      max: 230000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["AWS", "Azure", "GCP", "Kubernetes", "Terraform"],
    requirements: [
      "7+ years experience",
      "Multi-cloud expertise",
      "Architecture certifications",
    ],
    benefits: [
      "Health Insurance",
      "401k Match",
      "Remote Work",
      "Bonus Structure",
    ],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  // Mobile Development
  {
    jobTitle: "Senior iOS Developer",
    category: "Mobile Development",
    company: {
      name: "MobileFirst Inc",
      industry: "Mobile Apps",
      size: "100-200",
    },
    location: { country: "United States", city: "Los Angeles", remote: true },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 130000 * USD_TO_INR,
      max: 180000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: ["Swift", "SwiftUI", "Objective-C", "Xcode", "REST APIs"],
    requirements: [
      "5+ years iOS development",
      "App Store published apps",
      "Strong UI/UX sense",
    ],
    benefits: ["Health Insurance", "Stock Options", "Remote Work"],
    trending: false,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  {
    jobTitle: "React Native Developer",
    category: "Mobile Development",
    company: {
      name: "CrossPlatform Solutions",
      industry: "Technology",
      size: "50-100",
    },
    location: { country: "United States", city: "Miami", remote: true },
    experienceLevel: "Mid",
    employmentType: "Full-time",
    salaryRange: {
      min: 105000 * USD_TO_INR,
      max: 145000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: [
      "React Native",
      "JavaScript",
      "TypeScript",
      "Redux",
      "Firebase",
    ],
    requirements: [
      "3+ years mobile development",
      "Cross-platform experience",
      "Strong React knowledge",
    ],
    benefits: ["Health Insurance", "Remote Work", "Flexible Hours"],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
  // Cybersecurity
  {
    jobTitle: "Security Engineer",
    category: "Cybersecurity",
    company: {
      name: "SecureNet Corp",
      industry: "Cybersecurity",
      size: "200-500",
    },
    location: {
      country: "United States",
      city: "Washington DC",
      remote: false,
    },
    experienceLevel: "Senior",
    employmentType: "Full-time",
    salaryRange: {
      min: 140000 * USD_TO_INR,
      max: 195000 * USD_TO_INR,
      currency: "INR",
      period: "yearly",
    },
    techStack: [
      "Python",
      "Security Tools",
      "Penetration Testing",
      "AWS Security",
      "SIEM",
    ],
    requirements: [
      "5+ years security experience",
      "Security certifications (CISSP, CEH)",
      "Incident response",
    ],
    benefits: [
      "Health Insurance",
      "401k",
      "Security Clearance",
      "Training Budget",
    ],
    trending: true,
    postedDate: new Date(),
    fetchedAt: new Date(),
  },
];

try {
  let saved = 0;

  for (const job of sampleJobs) {
    try {
      // Check if similar job already exists today
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const exists = await JobSalary.findOne({
        jobTitle: job.jobTitle,
        fetchedAt: { $gte: today },
      });

      if (!exists) {
        await JobSalary.create(job);
        saved++;
        console.log(`✅ Added: ${job.jobTitle} at ${job.company.name}`);
      } else {
        console.log(`⏭️  Skipped: ${job.jobTitle} (already exists today)`);
      }
    } catch (err) {
      console.error(`❌ Error adding job: ${err.message}`);
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - New jobs added: ${saved}`);
  console.log(`   - Total in database: ${await JobSalary.countDocuments()}`);

  // Show latest 5 jobs
  console.log(`\n💼 Latest 5 jobs in database:`);
  const latest = await JobSalary.find().sort({ fetchedAt: -1 }).limit(5);
  latest.forEach((job, i) => {
    const date = job.fetchedAt ? job.fetchedAt.toLocaleDateString() : "N/A";
    console.log(
      `   ${i + 1}. [${date}] ${job.jobTitle} at ${
        job.company?.name || "Unknown"
      } - ₹${job.salaryRange?.min?.toLocaleString(
        "en-IN"
      )}-₹${job.salaryRange?.max?.toLocaleString("en-IN")}`
    );
  });

  process.exit(0);
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
