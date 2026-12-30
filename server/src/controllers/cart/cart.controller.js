import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { cartItems, womenProducts } from "../../db/schema.js";
import { getFormattedCart, MAX_ITEM_QUANTITY } from "../../utils/cart.js";

const addItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  size: z.string().trim().min(1).max(16).default("M"),
  quantity: z.coerce.number().int().min(1).max(MAX_ITEM_QUANTITY).default(1),
});

const updateItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(MAX_ITEM_QUANTITY),
  size: z.string().trim().min(1).max(16).optional(),
});

export const getCart = async (req, res) => {
  try {
    const data = await getFormattedCart(req.userCart.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to fetch cart:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const parsed = addItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item details",
      });
    }

    const { productId, size, quantity } = parsed.data;
    const normalizedSize = size.toUpperCase();

    const [product] = await db
      .select({
        pId: womenProducts.pId,
        price: womenProducts.price,
        colour: womenProducts.colour,
      })
      .from(womenProducts)
      .where(eq(womenProducts.pId, productId))
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const unitPrice = String(product.price ?? 0);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.cartId, req.userCart.id),
          eq(cartItems.productId, productId),
          eq(cartItems.size, normalizedSize),
        ),
      )
      .limit(1);

    if (existing) {
      const nextQuantity = Math.min(
        MAX_ITEM_QUANTITY,
        existing.quantity + quantity,
      );
      await db
        .update(cartItems)
        .set({
          quantity: nextQuantity,
          unitPrice,
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        cartId: req.userCart.id,
        productId,
        size: normalizedSize,
        colour: product.colour || null,
        quantity,
        unitPrice,
      });
    }

    const data = await getFormattedCart(req.userCart.id);
    return res.status(200).json({
      success: true,
      message: "Added to bag",
      data,
    });
  } catch (error) {
    console.error("Failed to add to cart:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to add item to bag",
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const itemId = Number.parseInt(req.params.itemId, 10);
    if (!Number.isFinite(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const parsed = updateItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity or size",
      });
    }

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(eq(cartItems.id, itemId), eq(cartItems.cartId, req.userCart.id)),
      )
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    if (parsed.data.quantity === 0) {
      await db.delete(cartItems).where(eq(cartItems.id, existing.id));
    } else {
      const updates = {
        quantity: parsed.data.quantity,
        updatedAt: new Date(),
      };
      if (parsed.data.size) {
        updates.size = parsed.data.size.toUpperCase();
      }
      await db
        .update(cartItems)
        .set(updates)
        .where(eq(cartItems.id, existing.id));
    }

    const data = await getFormattedCart(req.userCart.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to update cart item:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update bag item",
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const itemId = Number.parseInt(req.params.itemId, 10);
    if (!Number.isFinite(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const [deleted] = await db
      .delete(cartItems)
      .where(
        and(eq(cartItems.id, itemId), eq(cartItems.cartId, req.userCart.id)),
      )
      .returning({ id: cartItems.id });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const data = await getFormattedCart(req.userCart.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to remove cart item:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to remove item from bag",
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    await db.delete(cartItems).where(eq(cartItems.cartId, req.userCart.id));
    const data = await getFormattedCart(req.userCart.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to clear cart:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to clear bag",
    });
  }
};
