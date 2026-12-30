import express from "express";
import { checkDbConnection } from "../db/index.js";
import { isRedisReady } from "../lib/redis.js";
import { resolveCartUser } from "../middleware/resolveCartUser.js";
import controllers from "../controllers/indexController.js";

const router = express.Router();

// test routes
router.get("/health", async (req, res) => {
  try {
    await checkDbConnection();
    res.json({
      status: "ok",
      database: "connected",
      redis: isRedisReady() ? "connected" : "disconnected",
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    res.status(503).json({
      status: "error",
      database: "disconnected",
      redis: isRedisReady() ? "connected" : "disconnected",
    });
  }
});

// products routes
router.get("/get-products", controllers.GetAllProducts);
router.get("/products/:id", controllers.GetProductById);

// filter routes
router.get("/product-filters", controllers.GetProductFilters);
router.get("/filters/categories", controllers.GetCategories);
router.get("/filters/brands", controllers.GetBrands);
router.get("/filters/colours", controllers.GetColours);

// cart routes
router.get("/cart", resolveCartUser, controllers.GetCart);
router.post("/cart/items", resolveCartUser, controllers.AddToCart);
router.patch("/cart/items/:itemId", resolveCartUser, controllers.UpdateCartItem);
router.delete("/cart/items/:itemId", resolveCartUser, controllers.RemoveCartItem);
router.delete("/cart", resolveCartUser, controllers.ClearCart);

export default router;
