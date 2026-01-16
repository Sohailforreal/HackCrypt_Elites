const registerFaceRoute = require("./routes/registerFace");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", registerFaceRoute);

// 🔹 MongoDB connection
const MONGO_URI = "mongodb+srv://mohammedsohailshaikh027_db_user:FnxYGMCskoHTWsVT@attendance-cluster.ry6l2re.mongodb.net/?appName=attendance-cluster";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected ✅");
  })
  .catch((err) => {
    console.error("MongoDB connection error ❌", err);
  });

// 🔹 Test route
app.get("/", (req, res) => {
  res.send("Attendance Backend Running");
});

// 🔹 Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});