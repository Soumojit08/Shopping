import { count, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { orders, subscribers, users, womenProducts } from "../../db/schema.js";

export const getAdminOverview = async (req, res) => {
  try {
    const [
      [productCountRow],
      [userCountRow],
      [orderCountRow],
      [subscriberCountRow],
      [revenueRow],
    ] = await Promise.all([
      db.select({ value: count() }).from(womenProducts),
      db.select({ value: count() }).from(users),
      db.select({ value: count() }).from(orders),
      db.select({ value: count() }).from(subscribers),
      db
        .select({
          total: sql`coalesce(sum(${orders.totalAmount}), 0)`,
        })
        .from(orders)
        .where(ne(orders.status, "cancelled")),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalRevenue: Number(revenueRow?.total || 0),
          totalOrders: Number(orderCountRow?.value || 0),
          totalUsers: Number(userCountRow?.value || 0),
          totalProducts: Number(productCountRow?.value || 0),
          totalSubscribers: Number(subscriberCountRow?.value || 0),
        },
      },
    });
  } catch (error) {
    console.error("Failed to load admin overview:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin overview",
    });
  }
};
