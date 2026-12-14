
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const cropRoutes = require("./routes/cropRoutes");
const marketRoutes = require("./routes/marketRoutes");
const priceRoutes = require("./routes/priceRoutes");
const alertRoutes = require("./routes/alertRoutes");
// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });

// Home route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Agriculture Market Price Management System API is running!"
    });
});

// API routes
app.use("/api/crops", cropRoutes);
app.use("/api/markets", marketRoutes);
app.use("/api/prices", priceRoutes);
app.use("/api/alerts", alertRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
