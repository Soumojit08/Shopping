import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";
import { rateLimit } from "express-rate-limit";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import apiRoutes from "./routes/api.routes.js";
import controllers from "./controllers/indexController.js";
import { connectRedis } from "./lib/redis.js";
import logger from "./lib/logger.js";

const app = express();

// Trust first proxy hop (ngrok / reverse proxies) for accurate client IPs
app.set("trust proxy", 1);

const allowedOrigin = (process.env.CLIENT_URL || "http://localhost:5173")
  .trim()
  .replace(/\/+$/, "");

// Security & performance middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(compression());
app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === "/api/health",
    },
    customLogLevel: (req, res, err) => {
      if (res.statusCode >= 500 || err) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);

// Rate limiting (skip health checks and Clerk webhook retries)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) =>
    req.originalUrl === "/api/health" ||
    req.originalUrl === "/api/webhooks/clerk",
  message: {
    success: false,
    message: "Too many requests. Please try again shortly.",
  },
});

const subscriberLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many subscription attempts. Please try again later.",
  },
});

// Clerk webhook MUST receive raw unparsed JSON body before express.json()
app.post(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  controllers.HandleClerkWebhook,
);

// CORS & request parsing middleware
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(clerkMiddleware());

// Apply rate limiters & mount routes
app.use("/api/subscribers", subscriberLimiter);
app.use("/api", apiLimiter, apiRoutes);

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  void _next;
  logger.error({ err, url: req.originalUrl, method: req.method }, "Unhandled server error");
  if (res.headersSent) return;
  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

// Start the server
const PORT = process.env.PORT || 8000;

connectRedis();

app.listen(PORT, () => {
  logger.info({ port: PORT, origin: allowedOrigin }, "Server started");
});
