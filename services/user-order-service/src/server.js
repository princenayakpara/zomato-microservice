
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { initializeDatabase } = require("./config/db");
const { connectRabbitMQ } = require("./config/rabbitmq");

const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "User Order Service",
    status: "running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Start server after database and RabbitMQ connections succeed
const startServer = async () => {
  try {
    await initializeDatabase();
    await connectRabbitMQ();

    const PORT = process.env.PORT || 5001;

    app.listen(PORT, () => {
      console.log(`User Order Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start User Order Service:", error.message);
    process.exit(1);
  }
};

startServer();
