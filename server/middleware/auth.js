import jwt from "jsonwebtoken";       // Import jsonwebtoken to verify tokens
import User from "../models/User.js"; // Import User model

// ------------------- Middleware to Protect Routes ------------------- //
// This middleware verifies the JWT token, finds the user, and attaches the user to req object
export const protectRoute = async (req, res, next) => {
  try {
    // 1. Get token from request header
    // Tokens are usually sent in headers as: Authorization: Bearer <token>
    const authHeader = req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1]; // Extract the token part

    // 2. Verify token using JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find the user by ID (from token payload) and exclude password
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    // 4. Attach user to request object (so we can access req.user in routes)
    req.user = user;

    // 5. Call next() to proceed to the actual route handler
    next();
  } catch (error) {
    console.log("Auth middleware error", error);
    res.json({ success: false, message: "Invalid or expired token" });
  }
};
