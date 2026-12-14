
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        enum: ["farmer", "trader", "admin"],
        default: "farmer"
    },
    passwordHash: {
        type: String,
        select: false
    }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
