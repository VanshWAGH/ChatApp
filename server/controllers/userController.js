import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js"; // Import JWT generator
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js"; // Import Cloudinary config

// ------------------- Signup a New User ------------------- //
export const signup = async (req, res) => {
  const { fullName, email, password, bio } = req.body;

  try {
    // 1. Validate required fields
    if (!fullName || !email || !password || !bio) {
      return res.json({ success: false, message: "Missing Details" });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "Account already exists" });
    }

    // 3. Hash password securely
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create new user
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      bio,
    });

    // 5. Generate JWT
    const token = generateToken(newUser._id);

    // 6. Prepare user response (remove password)
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      user: userResponse,
      token,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.json({ success: false, message: error.message });
  }
};

// ------------------- Login a User ------------------- //
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const userData = await User.findOne({ email });
    if (!userData) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // 2. Validate password
    const isPasswordCorrect = await bcrypt.compare(password, userData.password);
    if (!isPasswordCorrect) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // 3. Generate token
    const token = generateToken(userData._id);

    // 4. Prepare response (remove password)
    const userResponse = userData.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      user: userResponse,
      token,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Login error:", error);
    res.json({ success: false, message: error.message });
  }
};

// ------------------- Check if User is Authenticated ------------------- //
export const checkAuth = (req, res) => {
  res.json({ success: true, user: req.user });
};

// ------------------- Update User Profile ------------------- //
export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio, fullName } = req.body;
    const userId = req.user._id;

    let updatedUser;

    if (!profilePic) {
      // Case 1: No new profile pic → update only bio + fullName
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { bio, fullName },
        { new: true }
      );
    } else {
      // Case 2: Upload profile pic to Cloudinary
      const upload = await cloudinary.uploader.upload(profilePic, {
        folder: "profile_pics", // optional: keeps uploads organized
      });

      updatedUser = await User.findByIdAndUpdate(
        userId,
        { profilePic: upload.secure_url, bio, fullName },
        { new: true }
      );
    }

    if (!updatedUser) {
      return res.json({ success: false, message: "User not found" });
    }

    // Remove password before sending back
    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    console.error("Update profile error:", error);
    res.json({ success: false, message: error.message });
  }
};
