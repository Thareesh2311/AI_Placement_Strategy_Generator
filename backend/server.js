
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const resumeRoutes = require("./routes/resumeRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const strategyRoutes = require("./routes/strategyRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// Basic security
app.disable("x-powered-by");
app.use(helmet());

// Trust Render's reverse proxy
if (process.env.RENDER === "true") {
  app.set("trust proxy", 1);
}

// Allow the configured frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

// Request body limit
app.use(express.json({ limit: "1mb" }));

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

// Resume upload protection
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many resume uploads. Please try again later.",
  },
});

// AI generation protection
const strategyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "AI generation limit reached. Please try again later.",
  },
});

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "AI Placement Strategy Generator API",
  });
});

// Health check for Render
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    backend: "running",
    database: connected ? "connected" : "disconnected",
  });
});

// Apply rate limits
app.use("/api", apiLimiter);
app.use("/api/resumes/upload", uploadLimiter);
app.use("/api/strategies/generate", strategyLimiter);

// Existing API routes
app.use("/api/resumes", resumeRoutes);
app.use("/api/skills", analysisRoutes);
app.use("/api/strategies", strategyRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "API endpoint not found.",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Request failed:", error.name);

  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || error.statusCode || 500;

  res.status(status >= 400 && status <= 599 ? status : 500).json({
    message:
      status === 413
        ? "Request is too large."
        : status === 400
          ? "Invalid request."
          : "Something went wrong. Please try again.",
  });
});

// Start server
async function startServer() {
  try {
    await connectDB();

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log("================================");
      console.log(" AI PLACEMENT STRATEGY GENERATOR");
      console.log("================================");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("Database: Connected");
      console.log("Security: Enabled");
      console.log("================================");
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Startup failed:", error.name);
    process.exit(1);
  }
}

startServer();
