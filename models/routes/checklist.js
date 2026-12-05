const express = require("express");
const Checklist = require("../checklist");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Get student's checklist progress
router.get("/", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        let checklist = await Checklist.findOne({
            userId: decoded.userId
        });

        if (!checklist) {
            checklist = await Checklist.create({
                userId: decoded.userId,
                completedItems: []
            });
        }

        res.json({
            message: "Checklist retrieved successfully",
            checklist
        });

    } catch (error) {
        console.error("Checklist Error:", error);

        res.status(401).json({
            message: "Authentication failed"
        });
    }
});

// Save student's checklist progress
router.post("/save", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const { completedItems } = req.body;

        if (
            !Array.isArray(completedItems) ||
            !completedItems.every(item => typeof item === "string")
        ) {
            return res.status(400).json({
                message: "Invalid checklist items"
            });
        }

        const checklist = await Checklist.findOneAndUpdate(
            { userId: decoded.userId },
            { completedItems },
            { new: true, upsert: true, runValidators: true }
        );

        res.json({
            message: "Checklist progress saved successfully",
            checklist
        });

    } catch (error) {
        console.error("Checklist Save Error:", error);

        res.status(500).json({
            message: "Unable to save checklist progress"
        });
    }
});

module.exports = router;