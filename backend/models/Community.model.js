import mongoose from "mongoose";

const responseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  content: {
    type: String,
    required: [true, "Response content is required"],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  upvotes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  isAccepted: {
    type: Boolean,
    default: false,
  },
});

const communityPostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    maxlength: [200, "Title cannot exceed 200 characters"],
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    trim: true,
  },
  category: {
    type: String,
    enum: [
      "General",
      "Career",
      "Technical",
      "Resume",
      "Interview",
      "Learning",
      "Project Help",
      "Other",
    ],
    default: "General",
  },
  tags: [
    {
      type: String,
      trim: true,
    },
  ],
  responses: [responseSchema],
  views: {
    type: Number,
    default: 0,
  },
  viewedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  upvotes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  isResolved: {
    type: Boolean,
    default: false,
  },
  isPinned: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field on save
communityPostSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for response count
communityPostSchema.virtual("responseCount").get(function () {
  return this.responses.length;
});

// Virtual for upvote count
communityPostSchema.virtual("upvoteCount").get(function () {
  return this.upvotes.length;
});

// Ensure virtuals are included in JSON
communityPostSchema.set("toJSON", { virtuals: true });
communityPostSchema.set("toObject", { virtuals: true });

export default mongoose.model("CommunityPost", communityPostSchema);
