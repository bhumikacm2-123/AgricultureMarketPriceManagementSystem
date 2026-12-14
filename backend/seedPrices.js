
const mongoose = require("mongoose");
require("dotenv").config();

const Crop = require("./models/crop");
const Market = require("./models/Market");
const PriceObservation = require("./models/PriceObservation");

// Demonstration prices in INR per quintal.
// These are sample values, not official market prices.
const samplePrices = {
    "Tomato": 2500,
    "Rice": 3200,
    "Ragi": 3800,
    "Jowar": 2800,
    "Maize": 2200,
    "Onion": 1800,
    "Potato": 1600,
    "Groundnut": 6500,
    "Tur Dal": 8500,
    "Green Gram": 7500,
    "Black Gram": 7000,
    "Bengal Gram": 6000,
    "Cotton": 7000,
    "Sugarcane": 350,
    "Banana": 2500
};

async function seedPrices() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully!");

        const crops = await Crop.find({
            cropName: { $in: Object.keys(samplePrices) }
        });

        const markets = await Market.find();

        if (crops.length === 0) {
            throw new Error("No crops found. Add crops first.");
        }

        if (markets.length === 0) {
            throw new Error("No markets found. Add markets first.");
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let added = 0;

        for (const crop of crops) {

            for (let i = 0; i < markets.length; i++) {

                const market = markets[i];

                // Different sample price for each market
                const modalPrice =
                    samplePrices[crop.cropName] + (i * 25);

                const minPrice = modalPrice - 200;
                const maxPrice = modalPrice + 200;

                const priceData = {
                    crop: crop._id,
                    market: market._id,
                    date: today,
                    minPrice: minPrice,
                    maxPrice: maxPrice,
                    modalPrice: modalPrice,
                    unit: "Quintal",
                    qualityGrade: "A",
                    source: "Demo Sample Data"
                };

                await PriceObservation.updateOne(
                    {
                        crop: crop._id,
                        market: market._id,
                        date: today,
                        source: "Demo Sample Data"
                    },
                    {
                        $set: priceData
                    },
                    {
                        upsert: true
                    }
                );

                added++;
            }
        }

        console.log("--------------------------------");
        console.log("Sample prices added successfully!");
        console.log("Crops processed:", crops.length);
        console.log("Markets processed:", markets.length);
        console.log("Price records processed:", added);
        console.log("--------------------------------");

    } catch (error) {

        console.error("Error adding prices:", error.message);

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedPrices();
