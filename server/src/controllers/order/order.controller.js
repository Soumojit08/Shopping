import crypto from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import {
  addresses,
  cartItems,
  orderItems,
  orders,
  reviews,
  womenProducts,
} from "../../db/schema.js";
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
} from "../../utils/cart.js";
import { invalidateCachePrefix } from "../../utils/cache.js";

const createOrderSchema = z.object({
  addressId: z.coerce.number().int().positive(),
  paymentMethod: z.enum(["cod", "upi", "card"]).default("cod"),
  notes: z.string().trim().max(500).optional().default(""),
});

const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SPT-${year}-${suffix}`;
};

export const createOrder = async (req, res) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Please select a shipping address and payment method",
      });
    }

    const { addressId, paymentMethod, notes } = parsed.data;
    const userId = req.appUser.id;
    const cartId = req.userCart.id;

    const result = await db.transaction(async (tx) => {
      const [address] = await tx
        .select()
        .from(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .limit(1);

      if (!address) {
        return { error: "Selected address not found", status: 404 };
      }

      const bagRows = await tx
        .select({
          id: cartItems.id,
          productId: cartItems.productId,
          size: cartItems.size,
          colour: cartItems.colour,
          quantity: cartItems.quantity,
          currentPrice: womenProducts.price,
          productName: womenProducts.name,
          productBrand: womenProducts.brand,
          productImg: womenProducts.img,
          productColour: womenProducts.colour,
        })
        .from(cartItems)
        .innerJoin(womenProducts, eq(cartItems.productId, womenProducts.pId))
        .where(eq(cartItems.cartId, cartId));

      if (bagRows.length === 0) {
        return { error: "Your bag is empty", status: 400 };
      }

      let subtotal = 0;
      const lineItems = bagRows.map((row) => {
        const unitPrice = Number(row.currentPrice ?? 0);
        const lineTotal = unitPrice * row.quantity;
        subtotal += lineTotal;
        return {
          productId: row.productId,
          productName: row.productName || "Spitty garment",
          productBrand: row.productBrand || null,
          productImg: row.productImg || null,
          size: row.size,
          colour: row.colour || row.productColour || null,
          quantity: row.quantity,
          unitPrice: unitPrice.toFixed(2),
          lineTotal: lineTotal.toFixed(2),
        };
      });

      const shippingFee =
        subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
      const discountAmount = 0;
      const totalAmount = subtotal + shippingFee - discountAmount;

      const addressSnapshot = {
        label: address.label,
        recipientName: address.recipientName,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      };

      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber: generateOrderNumber(),
          userId,
          addressId: address.id,
          shippingAddressSnapshot: addressSnapshot,
          status: paymentMethod === "cod" ? "confirmed" : "pending",
          paymentStatus: "pending",
          paymentMethod,
          subtotal: subtotal.toFixed(2),
          shippingFee: shippingFee.toFixed(2),
          discountAmount: discountAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          currency: "INR",
          notes: notes || null,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          lineItems.map((item) => ({
            orderId: order.id,
            ...item,
          })),
        )
        .returning();

      await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));

      return { order, items: insertedItems };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    await invalidateCachePrefix("admin:analytics");
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Failed to create order:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to place order",
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const userId = req.appUser.id;
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt), desc(orders.id));

    if (orderRows.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const orderIds = orderRows.map((row) => row.id);
    const [itemsRows, userReviewRows] = await Promise.all([
      db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, orderIds)),
      db
        .select({ productId: reviews.productId })
        .from(reviews)
        .where(eq(reviews.userId, userId)),
    ]);

    const reviewedProductIds = new Set(
      userReviewRows.map((row) => Number(row.productId)),
    );

    const itemsByOrder = new Map();
    for (const item of itemsRows) {
      if (!itemsByOrder.has(item.orderId)) {
        itemsByOrder.set(item.orderId, []);
      }
      itemsByOrder.get(item.orderId).push({
        ...item,
        hasReviewed: item.productId
          ? reviewedProductIds.has(Number(item.productId))
          : false,
      });
    }

    const data = orderRows.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) || [],
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to fetch orders:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const orderId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, req.appUser.id)))
      .limit(1);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    return res.status(200).json({
      success: true,
      data: { ...order, items },
    });
  } catch (error) {
    console.error("Failed to fetch order:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const orderId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const [existing] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, req.appUser.id)))
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (!["pending", "confirmed"].includes(existing.status)) {
      return res.status(400).json({
        success: false,
        message: `Orders in "${existing.status}" status cannot be cancelled`,
      });
    }

    const [updated] = await db
      .update(orders)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(orders.id, existing.id))
      .returning();

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, updated.id));

    await invalidateCachePrefix("admin:analytics");
    return res.status(200).json({
      success: true,
      message: "Order cancelled",
      data: { ...updated, items },
    });
  } catch (error) {
    console.error("Failed to cancel order:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
    });
  }
};
