import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { clerkMiddleware } from "@clerk/express";
import apiRoutes from "./routes/api.routes.js";
import controllers from "./controllers/indexController.js";
import { connectRedis } from "./lib/redis.js";

const app = express();

const allowedOrigin = (process.env.CLIENT_URL || "http://localhost:5173")
  .trim()
  .replace(/\/+$/, "");

// Clerk webhook MUST receive raw unparsed JSON body before express.json()
app.post(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  controllers.HandleClerkWebhook,
);

// Middleware
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(clerkMiddleware());

// Routes
app.use("/api", apiRoutes);

// Start the server
const PORT = process.env.PORT || 8000;

connectRedis();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
