
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectRabbitMQ = require("./config/rabbitmq");

const restaurantRoutes = require("./routes/restaurantRoutes");
const foodRoutes = require("./routes/foodRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "Restaurant Service",
    status: "running",
  });
});

// API routes
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/food", foodRoutes);

// Start server
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Atlas connected successfully!");

    await connectRabbitMQ();

    const PORT = process.env.PORT || 5002;

    app.listen(PORT, () => {
      console.log(`Restaurant Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Restaurant Service:", error.message);
    process.exit(1);
  }
};

startServer();
