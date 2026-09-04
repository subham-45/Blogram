import express from "express";
import bcrypt from "bcrypt";
import passport from "passport";
import User from "../models/User.js";
import { generateToken } from "../utils/jwtAuth.js";
import { jwtAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import { deleteS3Object } from "../utils/s3.js";
import { invalidatePostCaches } from "../utils/cache.js";

const router = express.Router();
// Register a new user account
router.post("/register", authLimiter, async (req, res) => {
  const { username, email, password, fullName, phone } = req.body;
  try {
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Fill all required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      fullName: fullName || "",
      phone: phone || "",
    });

    const token = generateToken(newUser);
    const userObj = newUser.toObject();
    const followers = userObj.followers?.length || 0;
    const followings = userObj.followings?.length || 0;

    delete userObj.password;
    delete userObj.followers;
    delete userObj.followings;

    res.status(201).json({ user: userObj, followers, followings, token });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
});

// Authenticate user credentials and return JWT token
router.post("/login", authLimiter, async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);
    const userObj = user.toObject();
    const followers = userObj.followers?.length || 0;
    const followings = userObj.followings?.length || 0;

    delete userObj.password;
    delete userObj.followers;
    delete userObj.followings;

    res.json({ user: userObj, followers, followings, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current authenticated user profile
router.get("/me", jwtAuth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.user.username }).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const followers = user.followers?.length || 0;
    const followings = user.followings?.length || 0;

    delete user.followers;
    delete user.followings;

    res.json({ user, followers, followings });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Initiate Google OAuth authentication
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

// Handle Google OAuth callback and redirect to client
router.get("/google/callback", passport.authenticate("google", {
  session: false,
  failureRedirect: "/login",
}), (req, res) => {
  const token = generateToken(req.user);
  res.redirect(`${process.env.CLIENT_URL}/google-auth?token=${token}&username=${req.user.username}`);
});

// Delete authenticated user account and associated data
router.delete("/account", jwtAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const fs = await import("fs");
    const path = await import("path");
    const Post = (await import("../models/Post.js")).default;
    const userPosts = await Post.find({ "author._id": userId });
    for (const post of userPosts) {
      if (post.image) {
        if (post.image.startsWith("/uploads/")) {
          const imgPath = path.default.join("uploads", path.default.basename(post.image));
          if (fs.default.existsSync(imgPath)) fs.default.unlinkSync(imgPath);
        } else {
          await deleteS3Object(post.image);
        }
      }
    }
    await Post.deleteMany({ "author._id": userId });

    await invalidatePostCaches(user.username);

    await User.updateMany(
      { followers: userId },
      { $pull: { followers: userId } }
    );
    await User.updateMany(
      { followings: userId },
      { $pull: { followings: userId } }
    );

    await User.deleteOne({ _id: userId });

    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    console.error("Account deletion error:", err);
    res.status(500).json({ message: "Failed to delete account" });
  }
});

export default router;
