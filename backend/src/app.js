import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import compression from "compression";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import creditsRoutes from "./routes/creditsRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminUploadRoutes from "./routes/adminUploadRoutes.js";

// Middleware imports
import errorHandler from "./middlewares/error.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import AppError from "./utils/appError.js";
import response from "./utils/response.js";

// Initialize Express App
const app = express();

// 1. Request logging with Morgan (in development mode)
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// 2. Security HTTP headers with Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
  })
);

// 3. Gzip payload compression
app.use(compression());

// 4. CORS configuration (with Cookie support)
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
app.use(
  cors({
    origin: [clientUrl, "http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// 5. Cookie Parser
app.use(cookieParser());

// 6. Body Parsers (Raw buffer parsed separately inside upload routes)
app.use((req, res, next) => {
  // If the request has content-type of an image, skip express.json parsing
  // to avoid consuming the request stream before express.raw handles it.
  const contentType = req.headers["content-type"] || "";
  if (contentType.startsWith("image/")) {
    next();
  } else {
    express.json({ limit: "5mb" })(req, res, next);
  }
});
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// 7. Global API Rate Limiter
app.use("/api", apiLimiter);

// 8. System API Health Check Route
app.get("/api/health", (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return response.success(res, "OK", { status: "healthy" });
  }
  return response.success(res, "System is healthy and online.", {
    uptime: Math.round(process.uptime()),
    timestamp: new Date(),
  });
});

// 9. Mount Application Route Groups
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/credits", creditsRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin/payments", adminRoutes);
app.use("/api/admin/uploads", adminUploadRoutes);

// 10. Handle 404 - Unmatched Routes
app.all("*", (req, res, next) => {
  next(new AppError(`Endpoint '${req.originalUrl}' not found on this server.`, 404));
});

// 11. Centralized Error Handling Middleware
app.use(errorHandler);

export default app;
