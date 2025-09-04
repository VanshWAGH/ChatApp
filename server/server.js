// Import required modules
import express from "express";     // Express framework for building APIs
import "dotenv/config";            // Load environment variables from .env
import cors from "cors";           // Middleware to handle Cross-Origin requests
import http from "http";           // Node.js built-in module to create HTTP server
import { connect } from "http2";
import { connectDb } from "./lib/db.js";

// ------------------- Initialize App ------------------- //
const app = express();             // Create an Express application
const server = http.createServer(app); // Create an HTTP server using Express app

// ------------------- Middleware ------------------- //
// Parse incoming JSON requests with a maximum size of 4MB
app.use(express.json({ limit: "4mb" }));

// Enable CORS so frontend can access the backend from different origins
app.use(cors());

// ------------------- Routes ------------------- //
// A simple route to check if the server is running (Health check endpoint)
app.use("/api/status", (req, res) => {
  res.send("✅ Server is live");
});


//--------------------Connection to MONGODB----------------------
await connectDb();

// ------------------- Server Listening ------------------- //
// Define the port from environment variables OR fallback to 5000
const PORT = process.env.PORT || 5000;

// Start the server and listen on the defined PORT
server.listen(PORT, () => {
  console.log("🚀 Server is running on PORT: " + PORT);
});
