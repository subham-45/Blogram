import express from "express";
import fs from "fs";
import path from "path";
import { jwtAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
const router = express.Router();

router.post("/", jwtAuth, upload.single("image"), async (req, res) => {
  try {
    const { title, body, topic, category } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const newPost = await Post.create({
      title,
      body,
      topic,
      category,
      image: imageUrl,
      author: {
        _id: req.user._id,
        username: req.user.username,
      },
    });

    req.app.locals.io.emit("postCreated", newPost);
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", jwtAuth, upload.single("image"), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.username !== req.user.username) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (req.body.body) post.body = req.body.body;

   
    if (req.body.removeImage === "true" && post.image) {
      const oldImagePath = path.join("uploads", path.basename(post.image));
      if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      post.image = null;
    }

    
    if (req.file) {
      if (post.image) {
        const oldImagePath = path.join("uploads", path.basename(post.image));
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      post.image = `/uploads/${req.file.filename}`;
    }

    post.isEdited = true;

    const updatedPost = await post.save();
    req.app.locals.io.emit("postEdited", updatedPost);
    res.json(updatedPost);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: err.message });
  }
});
router.get("/all", async (req, res) => {
  try {
    const posts = await Post.find({ category: "public" }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/user/:username", async (req, res) => {
  try {
    const posts = await Post.find({ "author.username": req.params.username }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/:id", jwtAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const user = await User.findById(post.author._id).select("-password").lean();
    const isFollowing = (user.followers || []).some(
      id => id.toString() === req.user._id.toString()
    );

    res.json({
      post,
      isFollowing
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/vote/:id", jwtAuth, async (req, res) => {
  try {
    const { action } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userIdStr = req.user._id.toString();

    if (action === "upvote") {
      post.downvotes = post.downvotes.filter(id => id.toString() !== userIdStr);
      if (!post.upvotes.some(id => id.toString() === userIdStr)) {
        post.upvotes.push(req.user._id);
      } else {
        post.upvotes = post.upvotes.filter(id => id.toString() !== userIdStr);
      }
    } else if (action === "downvote") {
      post.upvotes = post.upvotes.filter(id => id.toString() !== userIdStr);
      if (!post.downvotes.some(id => id.toString() === userIdStr)) {
        post.downvotes.push(req.user._id);
      } else {
        post.downvotes = post.downvotes.filter(id => id.toString() !== userIdStr);
      }
    }

    await post.save();
    res.json({
      upvotes: post.upvotes.length,
      downvotes: post.downvotes.length,
    });
  } catch (err) {
    res.status(500).json({ message: "Voting failed" });
  }
});
router.delete("/:id", jwtAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }
    if (post.image) {
      const imgPath = path.join("uploads", path.basename(post.image));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Post.deleteOne({ _id: req.params.id });
    req.app.locals.io.emit("postDeleted", req.params.id);
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Failed to delete post" });
  }
});

export default router;
