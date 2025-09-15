import mongoose from "mongoose";  // Import mongoose library for MongoDB interaction

// ------------------- Define Message Schema ------------------- //
// A schema defines the structure of the documents inside a MongoDB collection.
const messageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String },
    image: { type: String },
    seen: { type: Boolean, default: false }
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// ------------------- Create Message Model ------------------- //
// A model is a wrapper around the schema which gives us
// methods to interact with the "messages" collection in MongoDB.
const Message = mongoose.model("Message", messageSchema);

// Export the model so it can be used in other files
export default Message;
