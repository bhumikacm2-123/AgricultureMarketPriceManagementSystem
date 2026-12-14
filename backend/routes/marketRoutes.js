
const express = require("express");
const router = express.Router();
const Market = require("../models/Market");

// Add a market
router.post("/", async (req, res) => {
    try {
        const market = await Market.create(req.body);

        res.status(201).json({
            success: true,
            message: "Market added successfully",
            data: market
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Get all markets
router.get("/", async (req, res) => {
    try {
        const markets = await Market.find().sort({ marketName: 1 });

        res.json({
            success: true,
            data: markets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update market
router.put("/:id", async (req, res) => {
    try {
        const market = await Market.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!market) {
            return res.status(404).json({
                success: false,
                message: "Market not found"
            });
        }

        res.json({
            success: true,
            message: "Market updated successfully",
            data: market
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
