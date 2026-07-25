const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json());

// Auth routes
app.use("/api/auth", authRoutes);

// MongoDB Connection
const connectToDatabase = async () => {
  const candidateUris = [
    process.env.MONGO_URI,
    "mongodb://127.0.0.1:27017/tripvault",
    "mongodb://localhost:27017/tripvault",
  ].filter(Boolean);

  let lastError = null;

  for (const uri of candidateUris) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });

      console.log("MongoDB connected successfully");
      return;
    } catch (error) {
      lastError = error;
      console.warn("MongoDB connection failed:", error.message);
    }
  }

  console.warn("MongoDB unavailable.");
};

connectToDatabase();

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "TripVault API is running",
    status: "ok",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});