import mongoose from "mongoose";

// Mongoose schema definition for user accounts and profiles
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function () {
        return !this.googleId; 
      },
    },
    googleId: { type: String },
    followers: [{type: mongoose.Schema.Types.ObjectId, ref:'User'}],
    followings: [{type: mongoose.Schema.Types.ObjectId, ref:'User'}],
    fullName: { type: String, default: "" },
    dob: { type: String, default: "" },
    gender: { type: String, default: "" },
    phone: { type: String, default: "" },
    country: { type: String, default: "" },
    state: { type: String, default: "" },
    city: { type: String, default: "" },
    postalCode: { type: String, default: "" },
    isStudent: { type: Boolean, default: false },
    institution: { type: String, default: "" },
    bio: { type: String, default: "" },
    website: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    twitter: { type: String, default: "" }
  });
  

const User = mongoose.model("User", userSchema);
export default User;
