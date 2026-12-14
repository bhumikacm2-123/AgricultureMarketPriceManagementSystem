
const mongoose = require("mongoose");

const marketSchema = new mongoose.Schema({
    marketName: {
        type: String,
        required: true,
        trim: true
    },
    district: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    address: {
        type: String,
        default: ""
    }
}, { timestamps: true });

marketSchema.index({
    marketName: 1,
    district: 1,
    state: 1
});

module.exports = mongoose.model("Market", marketSchema);
