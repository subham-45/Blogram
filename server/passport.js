import passport from "passport";
import User from "./models/User.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import dotenv from "dotenv";
dotenv.config();

// Configure Google OAuth Strategy for Passport authentication
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `${process.env.SERVER_URL || "http://localhost:3002"}/api/auth/google/callback`,
  },
  async (accessToken, refreshToken, profile, done) => {
    let user = await User.findOne({ googleId: profile.id });
    if (!user) {
      const baseUsername = profile.emails[0].value.split("@")[0];
      let finalUsername = baseUsername;
      let counter = 1;
    
      while (await User.findOne({ username: finalUsername })) {
        finalUsername = `${baseUsername}${counter++}`;
      }
    
      user = await User.create({
        fullName: profile.displayName,
        email: profile.emails[0].value,
        username: finalUsername,
        googleId: profile.id
      });
    }    
    return done(null, user);
  }
));
