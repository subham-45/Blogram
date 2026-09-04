import jwt from "jsonwebtoken";

// Generate signed JWT token for authenticated user
export function generateToken(user) {
  return jwt.sign(
    {
      _id: user._id,
      email: user.email,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

// Verify and decode JWT token
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
