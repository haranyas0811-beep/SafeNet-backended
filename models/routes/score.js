const express = require("express");
const Score = require("../score");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const router = express.Router();

// Save student assessment score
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

        const { score, totalQuestions } = req.body;

        if (score === undefined || totalQuestions === undefined) {
            return res.status(400).json({
                message: "Please provide score details"
            });
        }

        if (
            !Number.isInteger(score) ||
            !Number.isInteger(totalQuestions) ||
            score < 0 ||
            totalQuestions <= 0 ||
            score > totalQuestions
        ) {
            return res.status(400).json({
                message: "Invalid score details"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(decoded.userId)) {
            return res.status(401).json({
                message: "Invalid user"
            });
        }

        const percentage = (score / totalQuestions) * 100;

        const newScore = await Score.create({
            userId: decoded.userId,
            score,
            totalQuestions,
            percentage
        });

        res.status(201).json({
            message: "Assessment score saved successfully",
            result: newScore
        });

    } catch (error) {
        console.error("Score Error:", error);

        res.status(401).json({
            message: "Authentication failed or score could not be saved"
        });
    }
});

module.exports = router;
// Get student's previous assessment scores
router.get("/history", async (req, res) => {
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

        const scores = await Score.find({
            userId: decoded.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Score history retrieved successfully",
            totalAttempts: scores.length,
            scores
        });

    } catch (error) {
        console.error("Score History Error:", error);

        res.status(401).json({
            message: "Authentication failed"
        });
    }
});
// Save Phishing Detective score
router.post("/phishing-save", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const { score, totalQuestions } = req.body;

        if (
            !Number.isInteger(score) ||
            !Number.isInteger(totalQuestions) ||
            score < 0 ||
            totalQuestions <= 0 ||
            score > totalQuestions
        ) {
            return res.status(400).json({
                message: "Invalid score details"
            });
        }

        const percentage = Math.round(
            (score / totalQuestions) * 100
        );

        const result = await Score.create({
            userId: decoded.userId,
            score,
            totalQuestions,
            percentage,
            activityType: "phishing"
        });

        res.status(201).json({
            message: "Phishing score saved successfully",
            result
        });

    } catch (error) {
        console.error("Phishing Score Error:", error);
        res.status(500).json({
            message: "Unable to save phishing score"
        });
    }
});