import bcrypt from "bcryptjs"; 
import { generateToken } from "../lib/utils.js"; // Import JWT generator
import User from "../models/User.js";            // Import User model

// ------------------- Signup a New User ------------------- //
// Controller function for registering a new user
export const signup = async (req, res) => {
  // Extract required fields from request body
  const { fullName, email, password, bio } = req.body;

  try {
    // 1. Check if all required fields are present
    if (!fullName || !email || !password || !bio) {
      return res.json({ success: false, message: "Missing Details" });
    }

    // 2. Check if the user already exists with the same email
    const user = await User.findOne({ email });
    if (user) {
      return res.json({ success: false, message: "Account already exists" });
    }

    // 3. Hash the password for security
    const salt = await bcrypt.genSalt(10); // Generate salt
    const hashedPassword = await bcrypt.hash(password, salt); // Hash password

    // 4. Create a new user in the database
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      bio,
    });

    // 5. Generate JWT token for the new user
    const token = generateToken(newUser._id);

    // 6. Send success response back to client
    // 🚨 FIX: remove password before sending response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      user: userResponse,
      token,
      message: "Account created successfully",
    });
  } catch (error) {
    console.log("Signup error", error);
    res.json({ success: false, message: error.message });
  }
};

// ------------------- Login a User ------------------- //
// Controller function for logging in an existing user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const userData = await User.findOne({ email });
    if (!userData) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // 2. Compare entered password with hashed password
    const isPasswordCorrect = await bcrypt.compare(password, userData.password);
    if (!isPasswordCorrect) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // 3. Generate token for the user
    const token = generateToken(userData._id);

    // 🚨 FIX: remove password before sending response
    const userResponse = userData.toObject();
    delete userResponse.password;

    // 4. Send success response
    res.json({
      success: true,
      user: userResponse,
      token,
      message: "Login successful",
    });
  } catch (error) {
    console.log("Login error", error);
    res.json({ success: false, message: error.message });
  }
};

// ------------------- Check if User is Authenticated ------------------- //
// Controller to check if user is authenticated
export const checkAuth = (req, res) => {
  // req.user is set in middleware after verifying token
  res.json({ success: true, user: req.user });
};
