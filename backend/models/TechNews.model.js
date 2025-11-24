import mongoose from "mongoose";

const techNewsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    content: {
      type: String,
    },
    url: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    source: {
      name: String,
      id: String,
    },
    author: String,
    category: {
      type: String,
      enum: [
        "AI & ML",
        "Web Development",
        "Mobile Development",
        "Cloud & DevOps",
        "Cybersecurity",
        "Blockchain",
        "Data Science",
        "Programming",
        "Other",
      ],
      default: "Other",
    },
    tags: [
      {
        type: String,
      },
    ],
    publishedAt: {
      type: Date,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    savedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for better search performance
techNewsSchema.index({ title: "text", description: "text" });
techNewsSchema.index({ publishedAt: -1 });
techNewsSchema.index({ category: 1 });

export default mongoose.model("TechNews", techNewsSchema);
