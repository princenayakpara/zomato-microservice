
const Restaurant = require("../models/Restaurant");

// ADD RESTAURANT
const addRestaurant = async (req, res) => {
  try {
    const { name, description, address, cuisine, rating, isOpen } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: "Restaurant name and address are required",
      });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      address,
      cuisine,
      rating,
      isOpen,
    });

    res.status(201).json({
      message: "Restaurant added successfully",
      restaurant,
    });
  } catch (error) {
    console.error("Add restaurant error:", error.message);

    res.status(500).json({
      message: "Failed to add restaurant",
    });
  }
};

// GET ALL RESTAURANTS
const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    console.error("Get restaurants error:", error.message);

    res.status(500).json({
      message: "Failed to fetch restaurants",
    });
  }
};

// GET RESTAURANT BY ID
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found",
      });
    }

    res.status(200).json({
      restaurant,
    });
  } catch (error) {
    console.error("Get restaurant error:", error.message);

    res.status(400).json({
      message: "Invalid restaurant ID",
    });
  }
};

module.exports = {
  addRestaurant,
  getRestaurants,
  getRestaurantById,
};
