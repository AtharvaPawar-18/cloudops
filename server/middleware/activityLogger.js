
const ActivityLog = require("../models/ActivityLog");

const activityLogger = (action, resource) => {
    return async (req, res, next) => {
        res.on("finish", async () => {
            try {
                // Log only successful operations
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    await ActivityLog.create({
                        user: req.user.id,
                        action,
                        resource,
                        resourceId: req.params.id || "",
                        details: `${req.method} ${req.originalUrl}`
                    });
                }
            } catch (error) {
                console.error("Activity logging failed:", error.message);
            }
        });

        next();
    };
};

module.exports = activityLogger;
