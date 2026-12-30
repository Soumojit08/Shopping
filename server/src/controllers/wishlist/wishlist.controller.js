import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { wishlistItems, womenProducts } from "../../db/schema.js";
import { getFormattedWishlist } from "../../utils/wishlist.js";

const productIdSchema = z.object({
  productId: z.coerce.number().int().positive(),
});

export const getWishlist = async (req, res) => {
  try {
    const data = await getFormattedWishlist(req.appUser.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to fetch wishlist:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist",
    });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const parsed = productIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const { productId } = parsed.data;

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

    await db
      .insert(wishlistItems)
      .values({ userId: req.appUser.id, productId })
      .onConflictDoNothing();

    const data = await getFormattedWishlist(req.appUser.id);
    return res.status(200).json({
      success: true,
      saved: true,
      message: "Saved to wishlist",
      data,
    });
  } catch (error) {
    console.error("Failed to save to wishlist:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to save item to wishlist",
    });
  }
};

export const toggleWishlistItem = async (req, res) => {
  try {
    const parsed = productIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const { productId } = parsed.data;

    const [existing] = await db
      .select({ id: wishlistItems.id })
      .from(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, req.appUser.id),
          eq(wishlistItems.productId, productId),
        ),
      )
      .limit(1);

    let saved = false;
    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
    } else {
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

      await db
        .insert(wishlistItems)
        .values({ userId: req.appUser.id, productId })
        .onConflictDoNothing();
      saved = true;
    }

    const data = await getFormattedWishlist(req.appUser.id);
    return res.status(200).json({
      success: true,
      saved,
      message: saved ? "Saved to wishlist" : "Removed from wishlist",
      data,
    });
  } catch (error) {
    console.error("Failed to toggle wishlist item:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update wishlist",
    });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const productId = Number.parseInt(req.params.productId, 10);
    if (!Number.isFinite(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    await db
      .delete(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, req.appUser.id),
          eq(wishlistItems.productId, productId),
        ),
      );

    const data = await getFormattedWishlist(req.appUser.id);
    return res.status(200).json({
      success: true,
      saved: false,
      data,
    });
  } catch (error) {
    console.error("Failed to remove wishlist item:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to remove item from wishlist",
    });
  }
};

export const clearWishlist = async (req, res) => {
  try {
    await db
      .delete(wishlistItems)
      .where(eq(wishlistItems.userId, req.appUser.id));

    const data = await getFormattedWishlist(req.appUser.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to clear wishlist:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to clear wishlist",
    });
  }
};
