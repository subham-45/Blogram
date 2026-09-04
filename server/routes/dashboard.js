import express from "express";
import { jwtAuth } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimiter.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { attachPresignedUrls } from "../utils/s3.js";
import { getCache, setCache, deleteCacheKey } from "../utils/cache.js";
const router = express.Router();

// Get follow counts for the authenticated user
router.get("/follow-counts", jwtAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("followers followings").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      followerCount: user.followers?.length || 0,
      followingCount: user.followings?.length || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch user profile and paginated public posts
router.get("/profile/:username", jwtAuth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 5);

    const user = await User.findOne({ username: req.params.username }).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const filter = {
      "author.username": req.params.username,
      category: "public",
    };

    const totalPosts = await Post.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit) || 1;
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const formattedPosts = await attachPresignedUrls(posts);

    const followersCount = user.followers?.length || 0;
    const followingsCount = user.followings?.length || 0;
    const isFollowing = (user.followers || []).some(
      id => id.toString() === req.user._id.toString()
    );    
    delete user.followers;
    delete user.followings;
    res.json({ 
      user, 
      followers: followersCount, 
      followings: followingsCount, 
      posts: formattedPosts,
      isFollowing,
      currentPage: page,
      totalPages,
      totalPosts,
      limit
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update profile details for authenticated user
router.put("/profile", jwtAuth, writeLimiter, async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(400).json({ message: "Email missing in token" });

    const user = await User.findOne({ email }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const updatableFields = [
      "fullName", "dob", "gender", "phone",
      "country", "state", "city", "postalCode",
      "isStudent", "institution", "bio",
      "website", "linkedin", "github", "twitter"
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    await user.save();
    await deleteCacheKey(`profile:${user.username}`);

    const io = req.app.locals.io;
    io.emit("profileUpdated", {
      username: user.username,
      updatedFields: req.body,
    });

    res.json({ message: "Profile updated", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Search users by username or full name
router.get("/search", jwtAuth, async (req, res) => {
  try {
    const q = req.query.q;
    if (!q || q.trim().length < 2) return res.json([]);

    const regex = new RegExp(q.trim(), "i");
    const users = await User.find({
      $or: [{ username: regex }, { fullName: regex }],
    })
      .select("username fullName bio")
      .limit(5)
      .lean();

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Search failed" });
  }
});

export default router;
