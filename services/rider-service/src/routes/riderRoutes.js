
const express = require("express");
const router = express.Router();

const {
  registerRider,
  loginRider,
  updateRiderStatus,
} = require("../controllers/riderController");

const protectRider = require("../middleware/authMiddleware");
const Rider = require("../models/Rider");

// Register Rider
router.post("/register", registerRider);

// Rider Login
router.post("/login", loginRider);

// Get Rider Profile
router.get("/profile", protectRider, async (req, res) => {
  try {
    const rider = await Rider.findById(req.riderId).select("-password");

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found",
      });
    }

    res.status(200).json(rider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Rider Online/Offline Status
router.patch("/status", protectRider, updateRiderStatus);

module.exports = router;
