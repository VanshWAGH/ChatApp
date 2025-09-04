import mongoose from "mongoose";  // Import mongoose library for MongoDB interaction

// ------------------- Define User Schema ------------------- //
// A schema defines the structure of the documents inside a MongoDB collection.
const userSchema = new mongoose.Schema(
  {
    // User's email - must be unique and required
    email: { type: String, required: true, unique: true },

    // Full name of the user - required
    fullName: { type: String, required: true },

    // Password - required and must be at least 6 characters
    password: { type: String, required: true, minlength: 6 },

    // Profile picture URL - optional, defaults to an empty string
    profilePic: { type: String, default: "" },

    // User's bio/description - optional
    bio: { type: String },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// ------------------- Create User Model ------------------- //
// A model is a wrapper around the schema which gives us
// methods to interact with the "users" collection in MongoDB.
const User = mongoose.model("User", userSchema);

// Export the model so it can be used in other files
export default User;
