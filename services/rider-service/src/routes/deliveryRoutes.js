
const express = require("express");
const router = express.Router();

const {
  assignDelivery,
} = require("../controllers/deliveryController");

// Assign rider to an order
router.post("/assign", assignDelivery);

module.exports = router;
