const express = require("express");
const router = express.Router();

const {
    addReading,
    getReadings,
    updateReading,
    deleteReading,
    getGlucoseReports
} = require("../controllers/readingController");

const authenticateUser = require("../middleware/authMiddleware");

// Add a new reading
router.post("/", authenticateUser, addReading);

// Get all readings
router.get("/", authenticateUser, getReadings);

// Update a reading
router.put("/:id", authenticateUser, updateReading);

// Delete a reading
router.delete("/:id", authenticateUser, deleteReading);

// Get glucose reports
router.get("/reports", authenticateUser, getGlucoseReports);

module.exports = router;