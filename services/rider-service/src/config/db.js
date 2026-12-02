
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Rider MongoDB Atlas connected successfully!");
  } catch (error) {
    console.error("Rider MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
