import mongoose from "mongoose";

const jobSalarySchema = new mongoose.Schema(
  {
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Software Development",
        "Data Science",
        "DevOps",
        "Cybersecurity",
        "Cloud Computing",
        "AI/ML",
        "Mobile Development",
        "Frontend",
        "Backend",
        "Full Stack",
        "QA/Testing",
        "Product Management",
        "UI/UX Design",
        "Other",
      ],
    },
    techStack: [
      {
        type: String,
      },
    ],
    experienceLevel: {
      type: String,
      required: true,
      enum: ["Entry", "Junior", "Mid", "Senior", "Lead", "Principal"],
    },
    salaryRange: {
      min: {
        type: Number,
        required: true,
      },
      max: {
        type: Number,
        required: true,
      },
      currency: {
        type: String,
        default: "INR",
      },
      period: {
        type: String,
        enum: ["hourly", "monthly", "yearly"],
        default: "yearly",
      },
    },
    location: {
      country: String,
      city: String,
      remote: {
        type: Boolean,
        default: false,
      },
    },
    company: {
      name: String,
      size: String,
      industry: String,
    },
    benefits: [
      {
        type: String,
      },
    ],
    requirements: [
      {
        type: String,
      },
    ],
    sourceUrl: String,
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
    postedDate: {
      type: Date,
    },
    trending: {
      type: Boolean,
      default: false,
    },
    growthRate: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
jobSalarySchema.index({ jobTitle: "text" });
jobSalarySchema.index({ category: 1, experienceLevel: 1 });
jobSalarySchema.index({ lastUpdated: -1 });
jobSalarySchema.index({ fetchedAt: -1 });
jobSalarySchema.index({ postedDate: -1 });

export default mongoose.model("JobSalary", jobSalarySchema);
