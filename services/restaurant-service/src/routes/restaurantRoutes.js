
const express = require("express");

const router = express.Router();

const {
  addRestaurant,
  getRestaurants,
  getRestaurantById,
} = require("../controllers/restaurantController");

// Add a restaurant
router.post("/", addRestaurant);

// Get all restaurants
router.get("/", getRestaurants);

// Get restaurant by ID
router.get("/:id", getRestaurantById);

module.exports = router;
