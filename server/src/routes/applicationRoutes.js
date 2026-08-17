const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

const router = express.Router();

// Create application
router.post("/", protect, createApplication);

// Get applications
router.get("/", protect, getApplications);
// Update application
router.put("/:id", protect, updateApplication);

// Delete application
router.delete("/:id", protect, deleteApplication);

module.exports = router;