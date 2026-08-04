const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const tripRoutes = require("./routes/trips");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Simple request logger for debugging
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);

// Serve public folder for uploaded fallback images
// Debug: log file existence for uploads before static serving
const fs = require('fs');
app.use((req, res, next) => {
  if (req.path && req.path.startsWith('/uploads')) {
    const target = path.join(__dirname, 'public', req.path);
    try {
      console.log('STATIC CHECK', req.path, 'exists?', fs.existsSync(target), '->', target);
    } catch (err) {
      console.error('STATIC CHECK ERROR', err);
    }
  }
  next();
});
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
const connectToDatabase = async () => {
  const candidateUris = [
    process.env.MONGO_URI,
    "mongodb://127.0.0.1:27017/tripvault",
    "mongodb://localhost:27017/tripvault",
  ].filter(Boolean);

  for (const uri of candidateUris) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });

      console.log("MongoDB connected successfully");
      return;
    } catch (error) {
      console.warn("MongoDB connection failed:", error.message);
    }
  }

  console.warn("MongoDB unavailable.");
};

connectToDatabase();

// Test Route
app.get("/", (req, res) => {
  res.json({
    message: "TripVault API is running",
    status: "ok",
  });
});

// Debug: list public uploads (temporary)
app.get("/debug/list-uploads", (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const uploadsDir = path.join(__dirname, 'public', 'uploads');
  try {
    const files = fs.readdirSync(uploadsDir);
    res.json({ path: uploadsDir, files });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});