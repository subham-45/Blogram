import mongoose from "mongoose";

// Mongoose schema definition for blog posts
const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    image: { type: String },
    topic: { type: String },
    summary: { type: String },
    tags: [{ type: String }],
    readingTime: { type: String },
    aiModel: { type: String },
    category: { type: String, enum: ["public", "private", "draft"], default: "public" },
    isEdited: { type: Boolean, default: false },
    views:{ type:Number, default: 0},
    author: {
      _id: { type: mongoose.Schema.Types.ObjectId, required: true },
      username: { type: String, required: true }
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
