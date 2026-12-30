import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
} from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { orderItems, orders, users } from "../../db/schema.js";
import { invalidateCachePrefix } from "../../utils/cache.js";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  })
  .refine(
    (data) => data.status !== undefined || data.paymentStatus !== undefined,
    { message: "Provide status or paymentStatus to update" },
  );

const attachOrderItems = async (orderRows) => {
  if (orderRows.length === 0) return [];
  const orderIds = orderRows.map((row) => row.id);
  const itemsRows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds));

  const itemsByOrder = new Map();
  for (const item of itemsRows) {
    if (!itemsByOrder.has(item.orderId)) {
      itemsByOrder.set(item.orderId, []);
    }
    itemsByOrder.get(item.orderId).push(item);
  }

  return orderRows.map((row) => {
    const items = itemsByOrder.get(row.id) || [];
    const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    return {
      ...row,
      itemCount,
      items,
    };
  });
};

export const getAdminOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );
    const offset = (page - 1) * limit;

    const status = String(req.query.status || "").trim().toLowerCase();
    const paymentStatus = String(req.query.paymentStatus || "")
      .trim()
      .toLowerCase();
    const search = String(req.query.search || "").trim();

    const conditions = [];
    if (ORDER_STATUSES.includes(status)) {
      conditions.push(eq(orders.status, status));
    }
    if (PAYMENT_STATUSES.includes(paymentStatus)) {
      conditions.push(eq(orders.paymentStatus, paymentStatus));
    }
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(orders.orderNumber, pattern),
          ilike(users.email, pattern),
          ilike(users.fullName, pattern),
        ),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, totalRows] = await Promise.all([
      db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          userId: orders.userId,
          customerName: users.fullName,
          customerEmail: users.email,
          shippingAddressSnapshot: orders.shippingAddressSnapshot,
          status: orders.status,
          paymentStatus: orders.paymentStatus,
          paymentMethod: orders.paymentMethod,
          subtotal: orders.subtotal,
          shippingFee: orders.shippingFee,
          discountAmount: orders.discountAmount,
          totalAmount: orders.totalAmount,
          currency: orders.currency,
          notes: orders.notes,
          createdAt: orders.createdAt,
          updatedAt: orders.updatedAt,
        })
        .from(orders)
        .leftJoin(users, eq(orders.userId, users.id))
        .where(whereClause)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ value: count() })
        .from(orders)
        .leftJoin(users, eq(orders.userId, users.id))
        .where(whereClause),
    ]);

    const data = await attachOrderItems(rows);
    const total = Number(totalRows[0]?.value || 0);

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Failed to fetch admin orders:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

export const getAdminOrderById = async (req, res) => {
  try {
    const orderId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const [row] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        userId: orders.userId,
        customerName: users.fullName,
        customerEmail: users.email,
        shippingAddressSnapshot: orders.shippingAddressSnapshot,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        paymentReference: orders.paymentReference,
        subtotal: orders.subtotal,
        shippingFee: orders.shippingFee,
        discountAmount: orders.discountAmount,
        totalAmount: orders.totalAmount,
        currency: orders.currency,
        notes: orders.notes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const [enriched] = await attachOrderItems([row]);
    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    console.error("Failed to fetch admin order:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details",
    });
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  try {
    const orderId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const parsed = updateOrderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message:
          parsed.error.issues[0]?.message || "Invalid order status update",
      });
    }

    const updates = { updatedAt: new Date() };
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.paymentStatus !== undefined) {
      updates.paymentStatus = parsed.data.paymentStatus;
    }

    const [updated] = await db
      .update(orders)
      .set(updates)
      .where(eq(orders.id, orderId))
      .returning();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const [withCustomer] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        userId: orders.userId,
        customerName: users.fullName,
        customerEmail: users.email,
        shippingAddressSnapshot: orders.shippingAddressSnapshot,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        subtotal: orders.subtotal,
        shippingFee: orders.shippingFee,
        discountAmount: orders.discountAmount,
        totalAmount: orders.totalAmount,
        currency: orders.currency,
        notes: orders.notes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .where(eq(orders.id, updated.id))
      .limit(1);

    await invalidateCachePrefix("admin:analytics");
    const [enriched] = await attachOrderItems([withCustomer]);

    return res.status(200).json({
      success: true,
      message: "Order updated",
      data: enriched,
    });
  } catch (error) {
    console.error("Failed to update admin order status:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update order",
    });
  }
};
