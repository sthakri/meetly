import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "./routes/users.routes.js";
import guestRoutes from "./routes/guest.routes.js";
import { connectToSocket } from "./controllers/socketManager.js";

// Load environment variables from .env file
dotenv.config();

const mongo_url = process.env.MONGO_URL;

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port", process.env.PORT || 8000);

app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/guest", guestRoutes);

// Helper function to list all routes
const listRoutes = () => {
  console.log("\n=== Registered Routes ===");

  // User routes
  console.log("\n📋 User Routes (/api/v1/users):");
  console.log("  POST   /api/v1/users/login");
  console.log("  POST   /api/v1/users/register");
  console.log("  POST   /api/v1/users/add_to_activity");
  console.log("  GET    /api/v1/users/get_all_activity");

  // Guest routes
  console.log("\n👤 Guest Routes (/api/v1/guest):");
  console.log("  POST   /api/v1/guest/create");
  console.log("  POST   /api/v1/guest/validate");
  console.log("  POST   /api/v1/guest/end");
  console.log("  GET    /api/v1/guest/active-sessions/:meetingCode");
  console.log("\n========================\n");
};

const start = async () => {
  app.set("mongo_user");
  const connectionDb = await mongoose.connect(mongo_url);
  console.log("MongoDB connection established");

  // List all registered routes
  listRoutes();

  server.listen(app.get("port"), () => {
    console.log(`Listening on port ${app.get("port")}`);
  });
};

start();
