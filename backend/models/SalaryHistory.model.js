import mongoose from "mongoose";

const salaryHistorySchema = new mongoose.Schema(
  {
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    experienceLevel: {
      type: String,
      required: true,
    },
    salaryData: {
      min: {
        type: Number,
        required: true,
      },
      max: {
        type: Number,
        required: true,
      },
      average: {
        type: Number,
        required: true,
      },
      currency: {
        type: String,
        default: "INR",
      },
    },
    recordDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    dataPoints: {
      type: Number,
      default: 1,
    },
    weekNumber: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
salaryHistorySchema.index({
  jobTitle: 1,
  category: 1,
  experienceLevel: 1,
  recordDate: -1,
});
salaryHistorySchema.index({ category: 1, experienceLevel: 1, recordDate: -1 });
salaryHistorySchema.index({ weekNumber: 1, year: 1 });

export default mongoose.model("SalaryHistory", salaryHistorySchema);
