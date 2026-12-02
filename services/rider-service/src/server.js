
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const riderRoutes = require("./routes/riderRoutes");
const deliveryRoutes = require("./routes/deliveryRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Rider routes
app.use("/api/riders", riderRoutes);
app.use("/api/deliveries", deliveryRoutes);
// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Zomato Rider Service is running!",
  });
});

const PORT = process.env.PORT || 5003;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Rider Service running on port ${PORT}`);
  });
};

startServer();
