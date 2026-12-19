const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            // Allow requests with no Origin header (curl, server-to-server) and
            // allow all origins when CORS_ORIGINS is not configured.
            if (!origin || allowedOrigins.length === 0) {
                return callback(null, true);
            }

            const normalizedOrigin = origin.replace(/\/$/, "");
            if (allowedOrigins.includes(normalizedOrigin)) {
                return callback(null, true);
            }

            return callback(null, false);
        },
    }),
);

app.use(express.json());

app.get("/api/health", async (req, res) => {
    try {
        await connectDB();
        res.status(200).json({
            status: "ok",
            database: "connected",
        });
    } catch (error) {
        res.status(503).json({
            status: "error",
            database: "disconnected",
            message: error.message,
        });
    }
});

// Every /api route needs an active MongoDB connection. On serverless, this
// awaits the cached connection before the request reaches the route handler.
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        res.status(500).json({
            message: "Database connection failed. Please try again shortly.",
        });
    }
});

app.use("/api/admin", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/user", userRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Central error handler (including multer upload errors).
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err && err.name === "MulterError") {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "Image is too large. Maximum allowed size is 4 MB."
                : err.message;
        return res.status(400).json({ message });
    }

    if (err && err.message === "Only image files are allowed") {
        return res.status(400).json({ message: err.message });
    }

    console.error("Unhandled error:", err);
    res.status(err?.status || 500).json({
        message: err?.message || "Internal server error",
    });
});

if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server started on port ${port}`);
    });
}

module.exports = app;
