const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./models/routes/auth");
const scoreRoutes = require("./models/routes/score");
const checklistRoutes = require("./models/routes/checklist");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/scores",scoreRoutes);
app.use("/api/checklist",checklistRoutes);

app.get("/", (req, res) => {
    res.send("SafeNet Backend is Running Successfully!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "SafeNet API is working!"
    });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`SafeNet server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });