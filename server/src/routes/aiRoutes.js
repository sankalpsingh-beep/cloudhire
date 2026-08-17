const express = require("express");
const protect = require("../middleware/authMiddleware");
const { matchResume } = require("../controllers/aiController");

const router = express.Router();

router.post("/match", protect, matchResume);

module.exports = router;