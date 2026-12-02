
const Delivery = require("../models/Delivery");
const Rider = require("../models/Rider");

// Assign an available rider to an order
const assignDelivery = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId || !Number.isInteger(Number(orderId)) || Number(orderId) <= 0) {
      return res.status(400).json({
        message: "A valid orderId is required",
      });
    }

    // Check whether order is already assigned
    const existingDelivery = await Delivery.findOne({
      orderId: Number(orderId),
    });

    if (existingDelivery) {
      return res.status(409).json({
        message: "This order already has a delivery assignment",
      });
    }

    // Find and reserve an online, available rider
    const rider = await Rider.findOneAndUpdate(
      {
        isOnline: true,
        isAvailable: true,
      },
      {
        isAvailable: false,
      },
      {
        new: true,
      }
    );

    if (!rider) {
      return res.status(404).json({
        message: "No available riders found",
      });
    }

    try {
      const delivery = await Delivery.create({
        orderId: Number(orderId),
        riderId: rider._id,
        status: "ASSIGNED",
      });

      res.status(201).json({
        message: "Delivery assigned successfully",
        delivery,
        rider: {
          id: rider._id,
          name: rider.name,
          phone: rider.phone,
        },
      });
    } catch (error) {
      // Release rider if delivery creation fails
      await Rider.findByIdAndUpdate(rider._id, {
        isAvailable: true,
      });

      throw error;
    }
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  assignDelivery,
};
