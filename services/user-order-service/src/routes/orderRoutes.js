
const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/orderController");

// Create a new order
router.post("/", authMiddleware, createOrder);

// Get all orders of logged-in user
router.get("/", authMiddleware, getOrders);

// Get a particular order
router.get("/:id", authMiddleware, getOrderById);

// Cancel an order
router.patch("/:id/cancel", authMiddleware, cancelOrder);

module.exports = router;
