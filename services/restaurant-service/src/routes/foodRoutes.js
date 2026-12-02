
const express = require("express");

const router = express.Router();

const {
  addFood,
  getAllFood,
  getFoodByRestaurant,
} = require("../controllers/foodController");

// Add food item
router.post("/", addFood);

// Get all food items
router.get("/", getAllFood);

// Get food items by restaurant
router.get("/restaurant/:restaurantId", getFoodByRestaurant);

module.exports = router;
