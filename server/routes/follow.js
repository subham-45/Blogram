import express from "express";
import { jwtAuth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// Toggle follow and unfollow status for a target user
router.post("/:username", jwtAuth, async (req, res) => {
  try {
    const { username } = req.params;

    const currentUser = await User.findById(req.user._id);
    const profileUser = await User.findOne({ username });

    if (!profileUser)
      return res.status(404).json({ message: "User not found" });

    if (profileUser._id.equals(currentUser._id))
      return res.status(400).json({ message: "Cannot follow yourself" });

    let isFollowing = false;

    if (currentUser.followings.includes(profileUser._id)) {
      currentUser.followings = currentUser.followings.filter(
        (id) => id.toString() !== profileUser._id.toString()
      );
      profileUser.followers = profileUser.followers.filter(
        (id) => id.toString() !== currentUser._id.toString()
      );
    } else {
      currentUser.followings.push(profileUser._id);
      profileUser.followers.push(currentUser._id);
      isFollowing = true;
    }

    await currentUser.save();
    await profileUser.save();

    res.json({ success: true, isFollowing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
