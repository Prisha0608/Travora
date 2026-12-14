import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import redisClient from "./config/redis.js";
import logger from "./utils/logger.js";

const app = express();

app.use(express.json({ limit: "100kb" }));

// HTTP request logging using Morgan and Winston
app.use(
    morgan("combined", {
        stream: {
            write: (message) => logger.http(message.trim()),
        },
    })
);

console.log("CLIENT_URL:", process.env.CLIENT_URL);
logger.info("Travora backend initializing");

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));

// Limit login/register attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    message: { message: "Too many attempts, please try again later" },
});

// Routes
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Travora API is running" });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/trips", tripRoutes);

// Unknown API route
app.use("/api", (req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        logger.warn("Invalid JSON received", {
            method: req.method,
            url: req.originalUrl,
        });

        return res.status(400).json({
            message: "Invalid JSON in request body",
        });
    }

    logger.error("Request failed", {
        method: req.method,
        url: req.originalUrl,
        error: err.message,
        stack: err.stack,
    });

    res.status(500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

// Connect MongoDB and Redis before starting the server
connectDB().then(async() => {
    try {
        await redisClient.connect();
        logger.info("Redis connected successfully");
    } catch (error) {
        logger.error("Redis connection failed", {
            error: error.message,
        });
    }

    app.listen(PORT, () => {
        logger.info(`Server running on port ${PORT}`);
    });
});