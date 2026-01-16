const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");

router.post("/mark-attendance", async (req, res) => {
  try {
    console.log("Attendance request body:", req.body);

    const { studentId, name, className } = req.body;

    const now = new Date();
    const date = now.toISOString().split("T")[0];
    const time = now.toLocaleTimeString();

    const attendance = new Attendance({
      studentId,
      name,
      className,
      date,
      time,
      status: "Present"
    });

    await attendance.save();

    res.json({ message: "Attendance saved successfully ✅" });
  } catch (err) {
    console.error("Attendance save error:", err);
    res.status(500).json({ message: "Failed to save attendance ❌" });
  }
});

module.exports = router;