import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import apiRoutes from "./routes/api.routes.js";
import { connectRedis } from "./lib/redis.js";

const app = express();

const allowedOrigin = (process.env.CLIENT_URL || "http://localhost:5173")
  .trim()
  .replace(/\/+$/, "");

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

// Routes
app.use("/api", apiRoutes);

// Start the server
const PORT = process.env.PORT || 8000;

connectRedis();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
