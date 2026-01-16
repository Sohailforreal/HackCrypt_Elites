
const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

// POST: Register student face
router.post("/register-face", async (req, res) => {
  console.log("🔥 /register-face API HIT");
  try {
    const { studentId, name, className, faceDescriptors } = req.body;

    if (!studentId || !name || !className || !faceDescriptors) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existingStudent = await Student.findOne({ studentId });
    if (existingStudent) {
      return res.status(409).json({ message: "Student already registered" });
    }

    const student = new Student({
      studentId,
      name,
      className,
      faceDescriptors,
    });

    await student.save();

    res.status(201).json({ message: "Face registered successfully ✅" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error ❌" });
  }
});

module.exports = router;
