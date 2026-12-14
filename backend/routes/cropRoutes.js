
const express = require("express");
const router = express.Router();
const Crop = require("../models/crop");

// Add a new crop
router.post("/", async (req, res) => {
    try {
        const cropName = req.body.cropName?.trim();

        if (!cropName) {
            return res.status(400).json({
                success: false,
                message: "Crop name is required"
            });
        }

        // Check whether crop already exists
        const existingCrop = await Crop.findOne({
            cropName: {
                $regex: `^${cropName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (existingCrop) {
            return res.status(409).json({
                success: false,
                message: `${cropName} already exists. Please use the existing crop.`
            });
        }

        const crop = await Crop.create({
            ...req.body,
            cropName
        });

        res.status(201).json({
            success: true,
            message: "Crop added successfully",
            data: crop
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This crop already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get all crops
router.get("/", async (req, res) => {
    try {
        const crops = await Crop.find().sort({ cropName: 1 });

        res.json({
            success: true,
            data: crops
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get crop by ID
router.get("/:id", async (req, res) => {
    try {
        const crop = await Crop.findById(req.params.id);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: "Crop not found"
            });
        }

        res.json({ success: true, data: crop });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Update crop
router.put("/:id", async (req, res) => {
    try {
        const crop = await Crop.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: "Crop not found"
            });
        }

        res.json({
            success: true,
            message: "Crop updated successfully",
            data: crop
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A crop with this name already exists."
            });
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
