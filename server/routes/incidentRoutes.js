
const express = require("express");
const router = express.Router();

const Incident = require("../models/Incident");
const ActivityLog = require("../models/ActivityLog");

// Allowed fields for creating and updating incidents
const allowedFields = [
  "title",
  "service",
  "severity",
  "status",
  "description",
  "assignedTo",
];

// Extract only permitted fields
const getAllowedFields = (body) => {
  const data = {};

  allowedFields.forEach((field) => {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  });

  return data;
};

// Validate request body
const isValidBody = (body) => {
  return (
    body !== null &&
    typeof body === "object" &&
    !Array.isArray(body)
  );
};

// Record activity without breaking the main API operation
const logActivity = async (req, action, incidentId, details) => {
  try {
    await ActivityLog.create({
      user: req.user.id,
      action,
      resource: "Incident",
      resourceId: incidentId,
      details,
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

// GET all incidents
router.get("/", async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    console.error("Fetch incidents error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch incidents",
    });
  }
});

// GET single incident by ID
router.get("/:id", async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    console.error("Fetch incident error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch incident",
    });
  }
});

// CREATE incident
router.post("/", async (req, res) => {
  try {
    if (!isValidBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a valid object",
      });
    }

    const incidentData = getAllowedFields(req.body);
    const incident = await Incident.create(incidentData);

    await logActivity(
      req,
      "CREATE",
      incident._id.toString(),
      `Created incident: ${incident.title}`
    );

    res.status(201).json({
      success: true,
      message: "Incident created successfully",
      data: incident,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident data",
      });
    }

    console.error("Create incident error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create incident",
    });
  }
});

// UPDATE incident
router.patch("/:id", async (req, res) => {
  try {
    if (!isValidBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a valid object",
      });
    }

    const incidentData = getAllowedFields(req.body);

    if (Object.keys(incidentData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      incidentData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    await logActivity(
      req,
      "UPDATE",
      incident._id.toString(),
      `Updated incident: ${incident.title}`
    );

    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      data: incident,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident data",
      });
    }

    console.error("Update incident error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update incident",
    });
  }
});

// DELETE incident
router.delete("/:id", async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    await logActivity(
      req,
      "DELETE",
      incident._id.toString(),
      `Deleted incident: ${incident.title}`
    );

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    console.error("Delete incident error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete incident",
    });
  }
});

module.exports = router;
