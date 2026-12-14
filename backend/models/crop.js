const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema({
    cropName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    category: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ""
    },
    defaultUnit: {
        type: String,
        default: "Quintal"
    }
}, { timestamps: true });

module.exports = mongoose.model("Crop", cropSchema);