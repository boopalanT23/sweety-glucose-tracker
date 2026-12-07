require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const userRoutes = require("./routes/userRoutes");
const readingRoutes = require("./routes/readingRoutes");

app.use("/api/users", userRoutes);
app.use("/api/readings", readingRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Sweety Blood Glucose Tracker API is running!");
});

module.exports = app;