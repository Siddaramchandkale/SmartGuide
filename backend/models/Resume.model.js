import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    templateId: {
      type: String,
      default: "default",
    },
    personalInfo: {
      fullName: String,
      email: String,
      phone: String,
      location: String,
      website: String,
      linkedin: String,
      github: String,
      portfolio: String,
      summary: String,
    },
    education: [
      {
        institution: String,
        degree: String,
        field: String,
        startDate: Date,
        endDate: Date,
        gpa: String,
        description: String,
        current: Boolean,
      },
    ],
    experience: [
      {
        company: String,
        position: String,
        location: String,
        startDate: Date,
        endDate: Date,
        current: Boolean,
        description: String,
        achievements: [String],
      },
    ],
    skills: {
      technical: [String],
      soft: [String],
      languages: [String],
      frameworks: [String],
      tools: [String],
    },
    projects: [
      {
        name: String,
        description: String,
        technologies: [String],
        url: String,
        githubUrl: String,
        startDate: Date,
        endDate: Date,
        highlights: [String],
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        date: Date,
        expiryDate: Date,
        credentialId: String,
        url: String,
      },
    ],
    achievements: [
      {
        title: String,
        description: String,
        date: Date,
      },
    ],
    customSections: [
      {
        title: String,
        content: String,
        order: Number,
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    version: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

const coverLetterSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },
    jobTitle: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    recipientName: String,
    recipientTitle: String,
    content: {
      type: String,
      required: true,
    },
    templateId: {
      type: String,
      default: "default",
    },
    customizations: {
      tone: {
        type: String,
        enum: ["Professional", "Friendly", "Formal", "Creative"],
        default: "Professional",
      },
      length: {
        type: String,
        enum: ["Short", "Medium", "Long"],
        default: "Medium",
      },
    },
    aiGenerated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
resumeSchema.index({ user: 1 });
coverLetterSchema.index({ user: 1 });

export const Resume = mongoose.model("Resume", resumeSchema);
export const CoverLetter = mongoose.model("CoverLetter", coverLetterSchema);
