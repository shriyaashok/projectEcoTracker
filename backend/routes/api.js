const express = require("express");
const router = express.Router();

const activityController = require("../controllers/activityController");
const dashboardController = require("../controllers/dashboardController");
const Activity = require("../models/Activity");

// ✅ Main logging endpoints (used by AddEntry.jsx)
router.post("/log", activityController.createLog);
router.post("/calc", activityController.calculateOnly);
router.get("/analytics", activityController.analytics);

// ✅ Dashboard endpoints
router.get("/dashboard/summary", dashboardController.getSummary);

// ✅ Reset endpoint - Delete all entries for a user
router.delete("/reset/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const result = await Activity.deleteMany({ userId: String(userId) });

    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} entries`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("Reset error:", err);
    res.status(500).json({ error: err.message || "Failed to reset data" });
  }
});

module.exports = router;
