
const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },

    version: {
      type: String,
      required: [true, "Version is required"],
      trim: true,
    },

    environment: {
      type: String,
      enum: ["Development", "Staging", "Production"],
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Successful", "Failed"],
      default: "Pending",
    },

    deployedBy: {
      type: String,
      trim: true,
      default: "Admin",
    },

    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Deployment", deploymentSchema);
