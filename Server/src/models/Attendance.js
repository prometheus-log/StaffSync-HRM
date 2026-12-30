const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: [
            "Not Marked",
            "Present",
            "Late",
            "Absent",
            "Leave"
        ],
        default: "Not Marked"
    },

    checkIn: {
        type: Date,
        default: null
    }

}, { timestamps: true });

// One attendance record per employee per day
attendanceSchema.index(
    { employee: 1, date: 1 },
    { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);