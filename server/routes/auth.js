import express from "express";
import bcrypt from "bcrypt";
import passport from "passport";
import User from "../models/User.js";
import { generateToken } from "../utils/jwtAuth.js";
import { jwtAuth } from "../middleware/auth.js";

const router = express.Router();
// REGISTER
router.post("/register", async (req, res) => {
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

// LOGIN
router.post("/login", async (req, res) => {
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

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/google/callback", passport.authenticate("google", {
  session: false,
  failureRedirect: "/login",
}), (req, res) => {
  const token = generateToken(req.user);
  res.redirect(`${process.env.CLIENT_URL}/google-auth?token=${token}&username=${req.user.username}`);
});

export default router;
