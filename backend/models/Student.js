const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  className: {
    type: String,
    required: true
  },
  faceDescriptors: {
    type: [[Number]],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ⚠️ THIS LINE IS CRITICAL
module.exports = mongoose.model("Student", StudentSchema);