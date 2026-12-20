const express = require("express");
const router = express.Router();

const Deployment = require("../models/Deployment");

// GET all deployments
router.get("/", async (req, res) => {
  try {
    const deployments = await Deployment.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deployments.length,
      data: deployments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch deployments",
    });
  }
});

// GET deployment by ID
router.get("/:id", async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid deployment ID",
    });
  }
});

// CREATE deployment
router.post("/", async (req, res) => {
  try {
    const deployment = await Deployment.create(req.body);

    res.status(201).json({
      success: true,
      message: "Deployment created successfully",
      data: deployment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE deployment
router.patch("/:id", async (req, res) => {
  try {
    const deployment = await Deployment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Deployment updated successfully",
      data: deployment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE deployment
router.delete("/:id", async (req, res) => {
  try {
    const deployment = await Deployment.findByIdAndDelete(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Deployment deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid deployment ID",
    });
  }
});

module.exports = router;