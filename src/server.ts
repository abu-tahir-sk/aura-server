import mongoose from "mongoose";
import { Server } from "http";
import app from "./app";
import envVerse from "./config/env";
let server: Server;
const startServer = async () => {
  try {
    await mongoose.connect(envVerse.MONGO_URI);
    server = app.listen(envVerse.PORT, () => {
      console.log("Database connected successfully.");
      console.log("Server is running on", envVerse.PORT);
    });
  } catch (error) {
    console.log("Failed to connect database or start server:", error);
  }
};
startServer();