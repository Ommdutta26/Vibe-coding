require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const subscriptionRoutes = require("./routes/subscriptions");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/subscription-tracker";

app.use(cors());
app.use(express.json());

app.use("/api/subscriptions", subscriptionRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err.message));


if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;