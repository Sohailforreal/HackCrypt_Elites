const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

// GET single student with face data
router.get("/student/:studentId", async (req, res) => {
  try {
    const student = await Student.findOne(
      { studentId: req.params.studentId },
      { _id: 0 }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found ❌" });
    }

    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch student ❌" });
  }
});

module.exports = router;