const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
  studentId: String,
  name: String,
  className: String,
  date: String,
  time: String,
  status: {
    type: String,
    default: "Present"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Attendance", AttendanceSchema);