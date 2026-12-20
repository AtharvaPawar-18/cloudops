
const express = require("express");
const router = express.Router();

const ActivityLog = require("../models/ActivityLog");

// GET all activity logs
router.get("/", async (req, res) => {
    try {
        const logs = await ActivityLog.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            count: logs.length,
            data: logs
        });

    } catch (error) {
        console.error("Fetch activity logs error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch activity logs"
        });
    }
});

module.exports = router;
