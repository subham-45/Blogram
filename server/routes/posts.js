import express from "express";
import fs from "fs";
import path from "path";
import { jwtAuth } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimiter.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import {
  generatePresignedUploadUrl,
  deleteS3Object,
  attachPresignedUrls,
} from "../utils/s3.js";
import {
  getCache,
  setCache,
  invalidatePostCaches,
} from "../utils/cache.js";
import {
  generateSummaryAndTags,
  AVAILABLE_AI_MODELS,
} from "../utils/ai.js";

const router = express.Router();

// Get list of available AI models
router.get("/ai-models", (req, res) => {
  res.json(AVAILABLE_AI_MODELS);
});

// Generate AI summary and tags on demand
router.post("/ai-assist", jwtAuth, writeLimiter, async (req, res) => {
  try {
    const { title, body, modelName } = req.body;
    if (!body || body.trim().length < 10) {
      return res.status(400).json({ message: "Content is too short to generate summary & tags." });
    }
    const aiData = await generateSummaryAndTags({ title, body, modelName });
    res.json(aiData);
  } catch (err) {
    console.error("AI Assist error:", err);
    res.status(500).json({ message: "Failed to generate AI summary and tags" });
  }
});

// Generate pre-signed PUT URL for direct S3 upload
router.get("/presigned-url", jwtAuth, async (req, res) => {
  try {
    const { fileName, fileType } = req.query;
    if (!fileName || !fileType) {
      return res.status(400).json({ message: "fileName and fileType are required" });
    }
    const result = await generatePresignedUploadUrl(fileName, fileType);
    res.json(result);
  } catch (err) {
    console.error("Presigned URL error:", err);
    res.status(500).json({ message: "Failed to generate presigned upload URL" });
  }
});

// Create new blog post with direct upload support and AI metadata
router.post("/", jwtAuth, writeLimiter, async (req, res) => {
  try {
    let { title, body, topic, category, image, summary, tags, readingTime, aiModel } = req.body;
    const imageUrl = image || null;

    if ((!summary || !tags || tags.length === 0) && category === "public" && body && body.length >= 30) {
      try {
        const autoAi = await generateSummaryAndTags({ title, body });
        summary = summary || autoAi.summary;
        tags = tags && tags.length > 0 ? tags : autoAi.tags;
        readingTime = readingTime || autoAi.readingTime;
        aiModel = aiModel || autoAi.modelUsed;
      } catch (aiErr) {
        console.warn("Auto AI generation warning on publish:", aiErr.message);
      }
    }

    const newPost = await Post.create({
      title,
      body,
      topic,
      category,
      image: imageUrl,
      summary: summary || "",
      tags: tags || [],
      readingTime: readingTime || "1 min read",
      aiModel: aiModel || "gemini-1.5-flash",
      author: {
        _id: req.user._id,
        username: req.user.username,
      },
    });

    await invalidatePostCaches(req.user.username);

    const formattedPost = await attachPresignedUrls(newPost);
    req.app.locals.io.emit("postCreated", formattedPost);
    res.status(201).json(formattedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update existing post content, category, and media
router.put("/:id", jwtAuth, writeLimiter, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.username !== req.user.username) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (req.body.body) post.body = req.body.body;
    if (req.body.summary !== undefined) post.summary = req.body.summary;
    if (req.body.tags !== undefined) post.tags = req.body.tags;
    if (req.body.readingTime !== undefined) post.readingTime = req.body.readingTime;
    if (req.body.aiModel !== undefined) post.aiModel = req.body.aiModel;

    if (req.body.category && ["public", "private", "draft"].includes(req.body.category)) {
      post.category = req.body.category;
    }
    if (req.body.title) post.title = req.body.title;
    if (req.body.topic) post.topic = req.body.topic;

    if (req.body.removeImage === "true" || req.body.removeImage === true) {
      if (post.image) {
        if (post.image.startsWith("/uploads/")) {
          const oldImagePath = path.join("uploads", path.basename(post.image));
          if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
        } else {
          await deleteS3Object(post.image);
        }
        post.image = null;
      }
    }

    if (req.body.image && req.body.image !== post.image) {
      if (post.image) {
        if (post.image.startsWith("/uploads/")) {
          const oldImagePath = path.join("uploads", path.basename(post.image));
          if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
        } else {
          await deleteS3Object(post.image);
        }
      }
      post.image = req.body.image;
    }

    if (req.file) {
      if (post.image) {
        if (post.image.startsWith("/uploads/")) {
          const oldImagePath = path.join("uploads", path.basename(post.image));
          if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
        } else {
          await deleteS3Object(post.image);
        }
      }
      post.image = `/uploads/${req.file.filename}`;
    }

    post.isEdited = true;

    const updatedPost = await post.save();

    await invalidatePostCaches(post.author.username, req.params.id);

    const formattedPost = await attachPresignedUrls(updatedPost);
    req.app.locals.io.emit("postEdited", formattedPost);
    res.json(formattedPost);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Fetch top stories with Redis caching
router.get("/top", async (req, res) => {
  try {
    const cacheKey = "posts:top";
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const posts = await Post.find({ category: "public" }).sort({ createdAt: -1 }).limit(5);
    const formattedPosts = await attachPresignedUrls(posts);

    await setCache(cacheKey, formattedPosts, 120);
    res.json(formattedPosts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch all public posts with pagination, topic filtering, and Redis caching
router.get("/all", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 6);
    const { topic } = req.query;

    const cacheKey = `posts:all:page:${page}:limit:${limit}:topic:${topic || "All"}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const filter = { category: "public" };
    if (topic && topic !== "All") {
      filter.topic = new RegExp(topic, "i");
    }

    const totalPosts = await Post.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit) || 1;
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const formattedPosts = await attachPresignedUrls(posts);

    const responseData = {
      posts: formattedPosts,
      currentPage: page,
      totalPages,
      totalPosts,
      limit,
    };

    await setCache(cacheKey, responseData, 60);
    res.json(responseData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch posts by author username with category filtering and pagination
router.get("/user/:username", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 5);
    const { category } = req.query;

    const cacheKey = `posts:user:${req.params.username}:cat:${category || "all"}:page:${page}:limit:${limit}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const filter = { "author.username": req.params.username };
    if (category && ["public", "private", "draft"].includes(category)) {
      filter.category = category;
    }

    const totalPosts = await Post.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit) || 1;
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const formattedPosts = await attachPresignedUrls(posts);

    const responseData = {
      posts: formattedPosts,
      currentPage: page,
      totalPages,
      totalPosts,
      limit,
    };

    await setCache(cacheKey, responseData, 60);
    res.json(responseData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch single post by ID with author details
router.get("/:id", jwtAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.category !== "public" && post.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "This post is private" });
    }

    const user = await User.findById(post.author._id).select("-password").lean();
    const isFollowing = (user.followers || []).some(
      (id) => id.toString() === req.user._id.toString()
    );

    const formattedPost = await attachPresignedUrls(post);

    res.json({
      post: formattedPost,
      isFollowing,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle upvote or downvote on a post
router.patch("/vote/:id", jwtAuth, writeLimiter, async (req, res) => {
  try {
    const { action } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userIdStr = req.user._id.toString();

    if (action === "upvote") {
      post.downvotes = post.downvotes.filter((id) => id.toString() !== userIdStr);
      if (!post.upvotes.some((id) => id.toString() === userIdStr)) {
        post.upvotes.push(req.user._id);
      } else {
        post.upvotes = post.upvotes.filter((id) => id.toString() !== userIdStr);
      }
    } else if (action === "downvote") {
      post.upvotes = post.upvotes.filter((id) => id.toString() !== userIdStr);
      if (!post.downvotes.some((id) => id.toString() === userIdStr)) {
        post.downvotes.push(req.user._id);
      } else {
        post.downvotes = post.downvotes.filter((id) => id.toString() !== userIdStr);
      }
    }

    await post.save();

    await invalidatePostCaches(post.author.username, req.params.id);

    req.app.locals.io.emit("vote-updated", {
      postId: post._id.toString(),
      upvotes: post.upvotes.length,
      downvotes: post.downvotes.length,
    });
    res.json({
      upvotes: post.upvotes.length,
      downvotes: post.downvotes.length,
    });
  } catch (err) {
    res.status(500).json({ message: "Voting failed" });
  }
});

// Delete post and associated media files
router.delete("/:id", jwtAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    if (post.image) {
      if (post.image.startsWith("/uploads/")) {
        const imgPath = path.join("uploads", path.basename(post.image));
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      } else {
        await deleteS3Object(post.image);
      }
    }

    const authorUsername = post.author.username;
    await Post.deleteOne({ _id: req.params.id });

    await invalidatePostCaches(authorUsername, req.params.id);

    req.app.locals.io.emit("postDeleted", req.params.id);
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Failed to delete post" });
  }
});

export default router;
