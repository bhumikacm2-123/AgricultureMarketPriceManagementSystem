
const mongoose = require("mongoose");

const priceObservationSchema = new mongoose.Schema({
    crop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Crop",
        required: true
    },
    market: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Market",
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    minPrice: {
        type: Number,
        required: true,
        min: 0
    },
    maxPrice: {
        type: Number,
        required: true,
        min: 0
    },
    modalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    unit: {
        type: String,
        default: "Quintal"
    },
    qualityGrade: {
        type: String,
        enum: ["A", "B", "C", "Other"],
        default: "Other"
    },
    source: {
        type: String,
        default: "Sample Data"
    },
    recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }
}, { timestamps: true });

// Price validation
priceObservationSchema.pre("validate", function () {
    if (
        this.minPrice > this.maxPrice ||
        this.modalPrice < this.minPrice ||
        this.modalPrice > this.maxPrice
    ) {
        this.invalidate("modalPrice", "Prices must be in valid order.");
    }
});

// Database indexes
priceObservationSchema.index({
    crop: 1,
    market: 1,
    date: -1
});

priceObservationSchema.index({
    crop: 1,
    date: -1
});

module.exports = mongoose.model(
    "PriceObservation",
    priceObservationSchema
);
