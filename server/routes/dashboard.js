import express from "express";
import { jwtAuth } from "../middleware/auth.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
const router = express.Router();

router.get("/profile/:username", jwtAuth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    const posts = await Post.find({
      "author.username": req.params.username,
      category: "public",
    }).sort({ createdAt: -1 });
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
      posts,
      isFollowing 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


router.put("/profile", jwtAuth, async (req, res) => {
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

export default router;
