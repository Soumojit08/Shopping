import express from "express";
import { checkDbConnection } from "../db/index.js";
import { isRedisReady } from "../lib/redis.js";
import { getCache, setCache } from "../utils/cache.js";
import {
  requireAdmin,
  requireClerkAuth,
  resolveCartUser,
} from "../middleware/resolveCartUser.js";
import controllers from "../controllers/indexController.js";

const router = express.Router();

// test routes (cached 10s in L1 so health probes stay single-digit ms)
router.get("/health", async (req, res) => {
  try {
    const cached = await getCache("spitty:v1:system:health");
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }
    await checkDbConnection();
    const payload = {
      status: "ok",
      database: "connected",
      redis: isRedisReady() ? "connected" : "disconnected",
    };
    await setCache("spitty:v1:system:health", payload, 10);
    return res.json(payload);
  } catch (error) {
    console.error("Database health check failed:", error.message);
    return res.status(503).json({
      status: "error",
      database: "disconnected",
      redis: isRedisReady() ? "connected" : "disconnected",
    });
  }
});

// public products routes (keep /search before /:id)
router.get("/get-products", controllers.GetAllProducts);
router.get("/featured-products", controllers.GetFeaturedProducts);
router.get("/curated-categories", controllers.GetCuratedCategories);
router.get("/products/search", controllers.SearchProducts);
router.get("/products/:id", controllers.GetProductById);
router.get("/products/:productId/reviews", controllers.GetProductReviews);

// public filter routes
router.get("/product-filters", controllers.GetProductFilters);
router.get("/filters/categories", controllers.GetCategories);
router.get("/filters/brands", controllers.GetBrands);
router.get("/filters/colours", controllers.GetColours);

// protected user routes (Clerk JWT required)
router.post("/users/sync", requireClerkAuth, controllers.SyncUser);
router.get("/users/me", requireClerkAuth, controllers.GetCurrentUser);

// protected cart routes (Clerk JWT required)
router.get("/cart", resolveCartUser, controllers.GetCart);
router.post("/cart/items", resolveCartUser, controllers.AddToCart);
router.patch("/cart/items/:itemId", resolveCartUser, controllers.UpdateCartItem);
router.delete("/cart/items/:itemId", resolveCartUser, controllers.RemoveCartItem);
router.delete("/cart", resolveCartUser, controllers.ClearCart);

// protected wishlist routes (Clerk JWT required)
router.get("/wishlist", resolveCartUser, controllers.GetWishlist);
router.post("/wishlist/items", resolveCartUser, controllers.AddToWishlist);
router.post("/wishlist/toggle", resolveCartUser, controllers.ToggleWishlistItem);
router.delete(
  "/wishlist/items/:productId",
  resolveCartUser,
  controllers.RemoveFromWishlist,
);
router.delete("/wishlist", resolveCartUser, controllers.ClearWishlist);

// protected address routes (Clerk JWT required)
router.get("/addresses", resolveCartUser, controllers.GetAddresses);
router.post("/addresses", resolveCartUser, controllers.CreateAddress);
router.patch("/addresses/:id", resolveCartUser, controllers.UpdateAddress);
router.delete("/addresses/:id", resolveCartUser, controllers.DeleteAddress);

// public newsletter & storefront settings routes
router.post("/subscribers", controllers.SubscribeNewsletter);
router.get("/settings", controllers.GetPublicSettings);

// protected order routes (Clerk JWT required)
router.get("/orders", resolveCartUser, controllers.GetOrders);
router.get("/orders/:id", resolveCartUser, controllers.GetOrderById);
router.post("/orders", resolveCartUser, controllers.CreateOrder);
router.patch("/orders/:id/cancel", resolveCartUser, controllers.CancelOrder);

// protected review routes (Clerk JWT required)
router.get(
  "/products/:productId/reviews/eligibility",
  resolveCartUser,
  controllers.GetProductReviewEligibility,
);
router.post(
  "/products/:productId/reviews",
  resolveCartUser,
  controllers.UpsertProductReview,
);
router.delete("/reviews/:id", resolveCartUser, controllers.DeleteReview);

// protected admin routes (Clerk JWT + admin role required)
router.get(
  "/admin/overview",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminOverview,
);
router.get(
  "/admin/analytics",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminAnalytics,
);

// admin orders API
router.get(
  "/admin/orders",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminOrders,
);
router.get(
  "/admin/orders/:id",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminOrderById,
);
router.patch(
  "/admin/orders/:id/status",
  requireClerkAuth,
  requireAdmin,
  controllers.UpdateAdminOrderStatus,
);

// admin products API
router.get(
  "/admin/products",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminProducts,
);
router.post(
  "/admin/products",
  requireClerkAuth,
  requireAdmin,
  controllers.CreateAdminProduct,
);
router.patch(
  "/admin/products/:id",
  requireClerkAuth,
  requireAdmin,
  controllers.UpdateAdminProduct,
);
router.delete(
  "/admin/products/:id",
  requireClerkAuth,
  requireAdmin,
  controllers.DeleteAdminProduct,
);

// admin customers & roles API
router.get(
  "/admin/users",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminUsers,
);
router.patch(
  "/admin/users/:id/role",
  requireClerkAuth,
  requireAdmin,
  controllers.UpdateAdminUserRole,
);

// admin settings & cache API
router.get(
  "/admin/settings",
  requireClerkAuth,
  requireAdmin,
  controllers.GetAdminSettings,
);
router.patch(
  "/admin/settings",
  requireClerkAuth,
  requireAdmin,
  controllers.UpdateAdminSettings,
);
router.post(
  "/admin/settings/cache/flush",
  requireClerkAuth,
  requireAdmin,
  controllers.FlushAdminCache,
);

export default router;
