const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

router.get("/students", async (req, res) => {
  try {
    const students = await Student.find(
      {},
      { studentId: 1, name: 1, className: 1, _id: 0 }
    );
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch students ❌" });
  }
});

module.exports = router;