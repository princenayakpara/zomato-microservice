
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

// ADD FOOD ITEM
const addFood = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      restaurantId,
    } = req.body;

    if (!name || price == null || !restaurantId) {
      return res.status(400).json({
        message: "Name, price and restaurantId are required",
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Price must be a valid non-negative number",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found",
      });
    }

    const food = await Food.create({
      name,
      description,
      price: Number(price),
      category,
      restaurant: restaurantId,
    });

    res.status(201).json({
      message: "Food item added successfully",
      food,
    });
  } catch (error) {
    console.error("Add food error:", error.message);

    res.status(400).json({
      message: "Failed to add food item. Check the supplied data.",
    });
  }
};

// GET ALL FOOD ITEMS
const getAllFood = async (req, res) => {
  try {
    const foods = await Food.find()
      .populate("restaurant", "name address")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: foods.length,
      foods,
    });
  } catch (error) {
    console.error("Get food error:", error.message);

    res.status(500).json({
      message: "Failed to fetch food items",
    });
  }
};

// GET FOOD ITEMS BY RESTAURANT
const getFoodByRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found",
      });
    }

    const foods = await Food.find({
      restaurant: restaurantId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: foods.length,
      foods,
    });
  } catch (error) {
    console.error("Get restaurant food error:", error.message);

    res.status(400).json({
      message: "Invalid restaurant ID",
    });
  }
};

module.exports = {
  addFood,
  getAllFood,
  getFoodByRestaurant,
};
