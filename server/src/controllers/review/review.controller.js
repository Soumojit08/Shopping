import { and, desc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import {
  orderItems,
  orders,
  reviews,
  users,
  womenProducts,
} from "../../db/schema.js";
import {
  buildCacheKey,
  getCache,
  invalidateCachePrefix,
  setCache,
} from "../../utils/cache.js";

const REVIEWS_CACHE_TTL_SECONDS = 300;

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z
    .string()
    .trim()
    .min(3, "Please write at least a short sentence about this piece")
    .max(1500),
});

const parsePositiveId = (raw) => {
  const num = Number.parseInt(raw, 10);
  return Number.isFinite(num) && num > 0 ? num : null;
};

const getReviewEligibility = async (userId, productId) => {
  const [purchaseRows, existingReviewRows] = await Promise.all([
    db
      .select({
        status: orders.status,
      })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orders.userId, userId),
          eq(orderItems.productId, productId),
          ne(orders.status, "cancelled"),
          ne(orders.status, "returned"),
        ),
      )
      .orderBy(desc(orders.createdAt)),
    db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.productId, productId)))
      .limit(1),
  ]);

  const hasDeliveredPurchase = purchaseRows.some(
    (row) => row.status === "delivered",
  );
  const activeOrderStatus =
    !hasDeliveredPurchase && purchaseRows.length > 0
      ? purchaseRows[0].status
      : null;

  return {
    canReview: hasDeliveredPurchase,
    hasDeliveredPurchase,
    activeOrderStatus,
    hasReviewed: existingReviewRows.length > 0,
  };
};

const loadProductReviewsPayload = async (productId) => {
  const rows = await db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      productId: reviews.productId,
      rating: reviews.rating,
      title: reviews.title,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
      authorName: users.fullName,
      authorAvatar: users.avatarUrl,
    })
    .from(reviews)
    .leftJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.updatedAt), desc(reviews.id));

  const totalReviews = rows.length;
  let sum = 0;
  const counts = new Map([
    [5, 0],
    [4, 0],
    [3, 0],
    [2, 0],
    [1, 0],
  ]);

  for (const row of rows) {
    sum += Number(row.rating || 0);
    counts.set(row.rating, (counts.get(row.rating) || 0) + 1);
  }

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = counts.get(stars) || 0;
    const percent =
      totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { stars, count, percent };
  });

  const avgRating =
    totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

  return {
    reviews: rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      productId: row.productId,
      rating: row.rating,
      title: row.title || "",
      comment: row.comment || "",
      authorName: row.authorName || "Verified Buyer",
      authorAvatar: row.authorAvatar || "",
      verifiedPurchase: true,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })),
    summary: {
      totalReviews,
      avgRating,
      distribution,
    },
  };
};

export const getProductReviews = async (req, res) => {
  try {
    const productId = parsePositiveId(req.params.productId);
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const cacheKey = buildCacheKey("reviews:product", { productId });
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const data = await loadProductReviewsPayload(productId);
    const payload = { success: true, data };
    await setCache(cacheKey, payload, REVIEWS_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch product reviews:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load reviews",
    });
  }
};

export const getProductReviewEligibility = async (req, res) => {
  try {
    const productId = parsePositiveId(req.params.productId);
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const eligibility = await getReviewEligibility(req.appUser.id, productId);
    return res.status(200).json({
      success: true,
      data: eligibility,
    });
  } catch (error) {
    console.error("Failed to check review eligibility:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to verify review eligibility",
    });
  }
};

export const upsertProductReview = async (req, res) => {
  try {
    const productId = parsePositiveId(req.params.productId);
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid review input",
      });
    }

    const [product] = await db
      .select({ pId: womenProducts.pId })
      .from(womenProducts)
      .where(eq(womenProducts.pId, productId))
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const userId = req.appUser.id;
    const eligibility = await getReviewEligibility(userId, productId);
    if (!eligibility.hasDeliveredPurchase) {
      const message = eligibility.activeOrderStatus
        ? `You can review this piece once your order is delivered (currently ${eligibility.activeOrderStatus}).`
        : "Only customers who have purchased and received this item can leave a review.";
      return res.status(403).json({
        success: false,
        message,
      });
    }

    const { rating, title, comment } = parsed.data;

    const [existing] = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.productId, productId)))
      .limit(1);

    let updatedFlag = false;
    if (existing) {
      await db
        .update(reviews)
        .set({
          rating,
          title: title || null,
          comment,
          updatedAt: new Date(),
        })
        .where(eq(reviews.id, existing.id));
      updatedFlag = true;
    } else {
      await db.insert(reviews).values({
        userId,
        productId,
        rating,
        title: title || null,
        comment,
      });
    }

    await invalidateCachePrefix(`reviews:product:productid=${productId}`);
    const data = await loadProductReviewsPayload(productId);
    return res.status(updatedFlag ? 200 : 201).json({
      success: true,
      updated: updatedFlag,
      message: updatedFlag ? "Review updated" : "Review published",
      data,
    });
  } catch (error) {
    console.error("Failed to save review:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to save review",
    });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const reviewId = parsePositiveId(req.params.id);
    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const [existing] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, reviewId))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const isOwner = existing.userId === req.appUser.id;
    const isAdmin = req.appUser.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this review",
      });
    }

    await db.delete(reviews).where(eq(reviews.id, reviewId));
    await invalidateCachePrefix(`reviews:product:productid=${existing.productId}`);

    const data = await loadProductReviewsPayload(existing.productId);
    return res.status(200).json({
      success: true,
      message: "Review deleted",
      data,
    });
  } catch (error) {
    console.error("Failed to delete review:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};
