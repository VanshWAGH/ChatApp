// Import required modules
import express from "express";     // Express framework for building APIs
import "dotenv/config";            // Load environment variables from .env
import cors from "cors";           // Middleware to handle Cross-Origin requests
import http from "http";           // Node.js built-in module to create HTTP server
import { connectDb } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js"; // ✅ fixed typo
import { Server } from "socket.io";

// ------------------- Initialize App ------------------- //
const app = express();                 // Create an Express application
const server = http.createServer(app); // Create an HTTP server using Express app

// ------------------- Socket.io server ------------------- //
export const io = new Server(server, {
  cors: { origin: "*" }
});

// ------------------- Store online users ------------------- //
export const userSocketMap = {}; // { userId: socketId }

// ------------------- Socket.io connection handler ------------------- //
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User Connected", userId);

  if (userId) userSocketMap[userId] = socket.id;

  // Emit online users to all connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("User Disconnected", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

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

// Routes setup
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// ------------------- Connect to MongoDB ------------------- //
await connectDb();

// ------------------- Server Listening ------------------- //
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log("🚀 Server is running on PORT: " + PORT);
});
