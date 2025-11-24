import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["Personal", "Work", "Study", "Ideas", "Tasks", "Other"],
      default: "Personal",
    },
    tags: [
      {
        type: String,
      },
    ],
    color: {
      type: String,
      default: "#ffffff",
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    tasks: [
      {
        text: String,
        completed: Boolean,
        createdAt: Date,
        completedAt: Date,
      },
    ],
    attachments: [
      {
        name: String,
        url: String,
        type: String,
        size: Number,
      },
    ],
    reminders: [
      {
        datetime: Date,
        message: String,
        sent: Boolean,
      },
    ],
    sharedWith: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        permission: {
          type: String,
          enum: ["view", "edit"],
          default: "view",
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
noteSchema.index({ user: 1, isPinned: -1, createdAt: -1 });
noteSchema.index({ title: "text", content: "text" });
noteSchema.index({ tags: 1 });

export default mongoose.model("Note", noteSchema);
