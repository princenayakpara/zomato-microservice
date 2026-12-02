
const Rider = require("../models/Rider");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register Rider
const registerRider = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingRider = await Rider.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingRider) {
      return res.status(409).json({
        message: "Email or phone already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const rider = await Rider.create({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Rider registered successfully",
      rider: {
        id: rider._id,
        name: rider.name,
        email: rider.email,
        phone: rider.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Rider Login
const loginRider = async (req, res) => {
  try {
    const { email, password } = req.body;

    const rider = await Rider.findOne({ email });

    if (!rider) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, rider.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: rider._id, role: "rider" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      rider: {
        id: rider._id,
        name: rider.name,
        email: rider.email,
        isOnline: rider.isOnline,
        isAvailable: rider.isAvailable,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Rider Online/Offline Status
const updateRiderStatus = async (req, res) => {
  try {
    const { isOnline } = req.body;

    if (typeof isOnline !== "boolean") {
      return res.status(400).json({
        message: "isOnline must be true or false",
      });
    }

    const rider = await Rider.findByIdAndUpdate(
      req.riderId,
      {
        isOnline,
        isAvailable: isOnline,
      },
      { new: true }
    ).select("-password");

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found",
      });
    }

    res.status(200).json({
      message: isOnline
        ? "Rider is now online"
        : "Rider is now offline",
      rider,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerRider,
  loginRider,
  updateRiderStatus,
};
