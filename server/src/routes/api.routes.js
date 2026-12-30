import express from "express";
import { checkDbConnection } from "../db/index.js";
import controllers from "../controllers/indexController.js";

const router = express.Router();

// test routes
router.get("/health", async (req, res) => {
  try {
    await checkDbConnection();
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});

router.get("/get-products", controllers.GetAllProducts);
router.get("/product-filters", controllers.GetProductFilters);
router.get("/products/:id", controllers.GetProductById);

export default router;
