
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
    {
        crop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Crop",
            required: true
        },

        targetPrice: {
            type: Number,
            required: true,
            min: 0
        },

        condition: {
            type: String,
            enum: ["above", "below"],
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        },

        isTriggered: {
            type: Boolean,
            default: false
        },

        triggeredPrice: {
            type: Number,
            default: null
        },

        triggeredAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Alert", alertSchema);
