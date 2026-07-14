import mongoose from "mongoose";

const BlogSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      default: "General",
    },

    author: {
      type: String,
      default: "HealthNavo Team",
    },

    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },

    color: {
      type: String,
      default: "#1D8A82",
    },

    excerpt: {
      type: String,
      default: "",
    },

    content: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Blog ||
  mongoose.model("Blog", BlogSchema);