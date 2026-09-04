import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import postRoutes from "./routes/posts.js";
import dashboardRoutes from "./routes/dashboard.js";
import followRoutes from "./routes/follow.js";
import passport from "passport";
import "./passport.js";
import session from "express-session";
import { globalLimiter } from "./middleware/rateLimiter.js";
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});

// Initialize Socket.io instance on HTTP server
app.locals.io = io;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.use(
  session({
    secret: "blog_secret",
    resave: false,
    saveUninitialized: true,
  })
);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(passport.initialize());
app.use(passport.session());

// Global rate limiter middleware for API routes
app.use("/api", globalLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/follow", followRoutes);

// Socket.io real-time event handlers
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);
  socket.on("join-user-room", (userId) => {
    socket.join(userId);
  });
  socket.on("follow-toggle", ({ targetUserId, followerUserId, action }) => {
    const delta = action === "follow" ? 1 : -1;
    io.to(targetUserId).emit("follower-count-updated", {
      userId: targetUserId,
      delta,
    });
    io.to(followerUserId).emit("following-count-updated", {
      userId: followerUserId,
      delta,
    });
  });
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Connect to MongoDB and start HTTP server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    server.listen(process.env.PORT || 3002, () => {
      console.log("🚀 Server running on http://localhost:" + (process.env.PORT || 3002));
    });
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));
