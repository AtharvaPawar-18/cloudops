
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const incidentRoutes = require("./routes/incidentRoutes");
const deploymentRoutes = require("./routes/deploymentRoutes");
const authRoutes = require("./routes/authRoutes");
const activityRoutes = require("./routes/activityRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication middleware
const authMiddleware = require("./middleware/authMiddleware");

// API Routes
app.use("/api/auth", authRoutes);

// Protected APIs
app.use("/api/incidents", authMiddleware, incidentRoutes);
app.use("/api/deployments", authMiddleware, deploymentRoutes);
app.use("/api/activity", authMiddleware, activityRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "CloudOps API is running",
    status: "success",
  });
});

// Connect MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`CloudOps server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
