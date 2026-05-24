const mongoose = require("mongoose");

const residentSchema = new mongoose.Schema({
    fullName: String,
    phone: String,
    email: String,
    apartment: String,
    ownership: {
        type: String,
        default: "resident"
    }
});

module.exports = mongoose.model("Resident", residentSchema);