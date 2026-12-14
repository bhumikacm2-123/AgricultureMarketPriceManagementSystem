
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const PriceObservation = require("../models/PriceObservation");
const Alert = require("../models/Alert");


// AUTOMATIC PRICE ALERT CHECK
async function checkPriceAlerts(price) {
    try {
        const alerts = await Alert.find({
            crop: price.crop,
            isActive: true,
            isTriggered: false
        });

        for (const alert of alerts) {
            let shouldTrigger = false;

            if (
                alert.condition === "above" &&
                Number(price.modalPrice) >= alert.targetPrice
            ) {
                shouldTrigger = true;
            }

            if (
                alert.condition === "below" &&
                Number(price.modalPrice) <= alert.targetPrice
            ) {
                shouldTrigger = true;
            }

            if (shouldTrigger) {
                alert.isTriggered = true;
                alert.triggeredPrice = Number(price.modalPrice);
                alert.triggeredAt = new Date();

                await alert.save();

                console.log(
                    `PRICE ALERT TRIGGERED: ${alert._id}`
                );
            }
        }
    } catch (error) {
        console.error("Price alert check failed:", error.message);
    }
}

// ADD DAILY PRICE OBSERVATION
router.post("/", async (req, res) => {
    try {
        const price = await PriceObservation.create(req.body);

        // Check whether any price alerts should be triggered
        await checkPriceAlerts(price);

        res.status(201).json({
            success: true,
            message: "Market price added successfully",
            data: price
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// GET ALL PRICE OBSERVATIONS
router.get("/", async (req, res) => {
    try {
        const { crop, market, startDate, endDate } = req.query;

        const filter = {};

        if (crop) filter.crop = crop;
        if (market) filter.market = market;

        if (startDate || endDate) {
            filter.date = {};

            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        const prices = await PriceObservation.find(filter)
            .populate("crop", "cropName category")
            .populate("market", "marketName district state")
            .sort({ date: -1 });

        res.json({
            success: true,
            count: prices.length,
            data: prices
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// COMPARE CROP PRICES ACROSS MARKETS
router.get("/compare/:cropId", async (req, res) => {
    try {
        const comparison = await PriceObservation.aggregate([
            {
                $match: {
                    crop: new mongoose.Types.ObjectId(req.params.cropId)
                }
            },
            {
                $sort: { date: -1 }
            },
            {
                $group: {
                    _id: "$market",
                    latestDate: { $first: "$date" },
                    minimumPrice: { $first: "$minPrice" },
                    maximumPrice: { $first: "$maxPrice" },
                    modalPrice: { $first: "$modalPrice" }
                }
            },
            {
                $lookup: {
                    from: "markets",
                    localField: "_id",
                    foreignField: "_id",
                    as: "marketDetails"
                }
            },
            {
                $unwind: "$marketDetails"
            },
            {
                $project: {
                    _id: 0,
                    marketName: "$marketDetails.marketName",
                    district: "$marketDetails.district",
                    state: "$marketDetails.state",
                    latestDate: 1,
                    minimumPrice: 1,
                    maximumPrice: 1,
                    modalPrice: 1
                }
            }
        ]);

        res.json({
            success: true,
            data: comparison
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// CALCULATE PRICE STATISTICS
router.get("/statistics/:cropId", async (req, res) => {
    try {
        const stats = await PriceObservation.aggregate([
            {
                $match: {
                    crop: new mongoose.Types.ObjectId(req.params.cropId)
                }
            },
            {
                $group: {
                    _id: "$crop",
                    minimumPrice: { $min: "$minPrice" },
                    maximumPrice: { $max: "$maxPrice" },
                    averagePrice: { $avg: "$modalPrice" },
                    totalRecords: { $sum: 1 }
                }
            }
        ]);

        res.json({
            success: true,
            data: stats[0] || null
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE PRICE OBSERVATION
router.put("/:id", async (req, res) => {
    try {
        const price = await PriceObservation.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!price) {
            return res.status(404).json({
                success: false,
                message: "Price observation not found"
            });
        }

        // Check alerts after updating the price
        await checkPriceAlerts(price);

        res.json({
            success: true,
            message: "Price updated successfully",
            data: price
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
