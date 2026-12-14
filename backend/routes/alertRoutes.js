
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Alert = require("../models/Alert");
const Crop = require("../models/crop");

// ADD NEW PRICE ALERT
router.post("/", async (req, res) => {
    try {
        const { crop, targetPrice, condition } = req.body;

        if (!crop || !targetPrice || !condition) {
            return res.status(400).json({
                success: false,
                message: "Crop, target price and condition are required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(crop)) {
            return res.status(400).json({
                success: false,
                message: "Invalid crop ID."
            });
        }

        if (!Number.isFinite(Number(targetPrice)) || Number(targetPrice) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Target price must be greater than zero."
            });
        }

        if (!["above", "below"].includes(condition)) {
            return res.status(400).json({
                success: false,
                message: "Condition must be above or below."
            });
        }

        const cropExists = await Crop.findById(crop);

        if (!cropExists) {
            return res.status(404).json({
                success: false,
                message: "Crop not found."
            });
        }

        const alert = await Alert.create({
            crop,
            targetPrice: Number(targetPrice),
            condition
        });

        res.status(201).json({
            success: true,
            message: "Price alert created successfully.",
            data: alert
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET ALL PRICE ALERTS
router.get("/", async (req, res) => {
    try {
        const alerts = await Alert.find()
            .populate("crop", "cropName")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: alerts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE PRICE ALERT
router.delete("/:id", async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Alert not found."
            });
        }

        res.json({
            success: true,
            message: "Alert deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ACTIVATE OR DEACTIVATE ALERT
router.patch("/:id/toggle", async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id);

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Alert not found."
            });
        }

        alert.isActive = !alert.isActive;
        await alert.save();

        res.json({
            success: true,
            message: "Alert status updated.",
            data: alert
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
