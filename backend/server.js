const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const registerFaceRoute = require("./routes/registerFace");
const studentsRoute = require("./routes/students");
const studentRoute = require("./routes/student");
const attendanceRoute = require("./routes/attendance");


require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 MongoDB connection
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected ✅");
  })
  .catch((err) => {
    console.error("MongoDB connection error ❌", err);
  });

// 🔹 ROUTES (THIS PART WAS BROKEN)
app.use("/api", registerFaceRoute);
app.use("/api", studentsRoute);
app.use("/api", studentRoute);
app.use("/api", attendanceRoute);

// 🔹 Test route
app.get("/", (req, res) => {
  res.send("Attendance Backend Running");
});

// 🔹 Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});