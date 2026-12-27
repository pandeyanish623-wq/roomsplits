const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const ApiResponse = require("./utils/ApiResponse");
const { MESSAGES } = require("./constants/messages");
const authRoutes = require("./routes/authRoutes");
const ownerRoutes = require("./routes/ownerRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const adminRoutes = require("./routes/adminRoutes");
const visitRoutes = require("./routes/visitRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const roomRoutes = require("./routes/roomRoutes");

const app = express();

// Trust first reverse proxy (Render / Vercel) for accurate IP rate-limiting & secure cookies
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Security & request parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buf) => {
      // Preserve raw request body for Cashfree webhook signature verification
      if (req.originalUrl.startsWith("/api/payments/webhook")) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Serve local uploaded public photos in development when Cloudinary is not configured
if (process.env.NODE_ENV !== "production") {
  app.use(
    "/uploads/owner-profiles",
    express.static(path.join(process.cwd(), "uploads", "owner-profiles"))
  );
  app.use(
    "/uploads/property-photos",
    express.static(path.join(process.cwd(), "uploads", "property-photos"))
  );
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  try {
    const dbReadyState = mongoose.connection.readyState;
    const dbStates = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          service: "roomsplits-backend",
          environment: process.env.NODE_ENV || "development",
          database: dbStates[dbReadyState] || "unknown",
          timestamp: new Date().toISOString(),
        },
        MESSAGES.SERVER_HEALTHY
      )
    );
  } catch (error) {
    console.error("Health check error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
});

// Feature routes
app.use("/api/auth", authRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/visits", visitRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Fallback 404 handler for unmatched API routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: MESSAGES.NOT_FOUND,
  });
});

// Global error handler (e.g. Multer file size/type errors)
app.use((err, req, res, next) => {
  if (err?.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file is too large. Maximum allowed size is 5MB per file."
        : err.message;
    return res.status(400).json({ success: false, message });
  }
  if (err?.message) {
    return res.status(400).json({ success: false, message: err.message });
  }
  return res.status(500).json({
    success: false,
    message: MESSAGES.INTERNAL_ERROR,
  });
});

module.exports = app;
