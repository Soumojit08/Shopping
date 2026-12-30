import { count, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import {
  carts,
  cartItems,
  orderItems,
  orders,
  subscribers,
  users,
  wishlistItems,
  womenProducts,
} from "../../db/schema.js";

import {
  buildCacheKey,
  getCache,
  setCache,
} from "../../utils/cache.js";

const ANALYTICS_CACHE_TTL_SECONDS = 30;
const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const RANGE_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export const getAdminOverview = async (req, res) => {
  try {
    const cacheKey = buildCacheKey("admin:analytics:overview");
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }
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

    const totalRevenue = Number(revenueRow?.total || 0);
    const totalOrders = Number(orderCountRow?.value || 0);

    const payload = {
      success: true,
      data: {
        stats: {
          totalRevenue,
          totalOrders,
          totalUsers: Number(userCountRow?.value || 0),
          totalProducts: Number(productCountRow?.value || 0),
          totalSubscribers: Number(subscriberCountRow?.value || 0),
          avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        },
      },
    };
    await setCache(cacheKey, payload, ANALYTICS_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to load admin overview:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin overview",
    });
  }
};

export const getAdminAnalytics = async (req, res) => {
  try {
    const rangeKey = String(req.query.range || "7d").toLowerCase();
    const days = RANGE_DAYS[rangeKey] || 7;
    const validRange = RANGE_DAYS[rangeKey] ? rangeKey : "7d";
    const cacheKey = buildCacheKey("admin:analytics", { range: validRange });
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const [
      [productCountRow],
      [userCountRow],
      [orderCountRow],
      [subscriberCountRow],
      [revenueRow],
      [activeCartUsersRow],
      [wishlistUsersRow],
      statusRows,
      topCategoryRows,
      recentOrderRows,
      seriesResult,
    ] = await Promise.all([
      db.select({ value: count() }).from(womenProducts),
      db.select({ value: count() }).from(users),
      db.select({ value: count() }).from(orders),
      db.select({ value: count() }).from(subscribers),
      db
        .select({
          total: sql`coalesce(sum(${orders.totalAmount}), 0)`,
          nonCancelledCount: count(),
        })
        .from(orders)
        .where(ne(orders.status, "cancelled")),
      db
        .select({
          value: sql`count(distinct ${carts.userId})`,
        })
        .from(carts)
        .innerJoin(cartItems, eq(cartItems.cartId, carts.id)),
      db
        .select({
          value: sql`count(distinct ${wishlistItems.userId})`,
        })
        .from(wishlistItems),
      db
        .select({
          status: orders.status,
          count: count(),
        })
        .from(orders)
        .groupBy(orders.status),
      db
        .select({
          name: womenProducts.products,
          productCount: count(),
        })
        .from(womenProducts)
        .where(
          sql`${womenProducts.products} is not null and ${womenProducts.products} <> ''`,
        )
        .groupBy(womenProducts.products)
        .orderBy(desc(count()))
        .limit(5),
      db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          customerName: users.fullName,
          customerEmail: users.email,
          status: orders.status,
          paymentStatus: orders.paymentStatus,
          totalAmount: orders.totalAmount,
          createdAt: orders.createdAt,
        })
        .from(orders)
        .leftJoin(users, eq(orders.userId, users.id))
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(6),
      db.execute(sql`
        WITH buckets AS (
          SELECT generate_series(
            date_trunc('day', now()) - (${days - 1} || ' days')::interval,
            date_trunc('day', now()),
            '1 day'::interval
          )::date AS day
        )
        SELECT
          to_char(b.day, 'YYYY-MM-DD') AS date,
          coalesce(sum(CASE WHEN o.status <> 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS revenue,
          count(o.id)::int AS orders
        FROM buckets b
        LEFT JOIN orders o
          ON date_trunc('day', o.created_at)::date = b.day
        GROUP BY b.day
        ORDER BY b.day ASC
      `),
    ]);

    // Fetch live sold units/revenue per category from order_items
    const categorySalesRows = await db
      .select({
        category: womenProducts.products,
        unitsSold: sql`coalesce(sum(${orderItems.quantity}), 0)`,
        salesRevenue: sql`coalesce(sum(${orderItems.lineTotal}), 0)`,
      })
      .from(orderItems)
      .innerJoin(womenProducts, eq(orderItems.productId, womenProducts.pId))
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(ne(orders.status, "cancelled"))
      .groupBy(womenProducts.products);

    const salesByCategory = new Map();
    for (const row of categorySalesRows) {
      if (row.category) {
        salesByCategory.set(row.category, {
          unitsSold: Number(row.unitsSold || 0),
          salesRevenue: Number(row.salesRevenue || 0),
        });
      }
    }

    const totalRevenue = Number(revenueRow?.total || 0);
    const nonCancelledCount = Number(revenueRow?.nonCancelledCount || 0);
    const totalOrders = Number(orderCountRow?.value || 0);
    const totalUsers = Number(userCountRow?.value || 0);
    const totalProducts = Number(productCountRow?.value || 0);

    const statusCountMap = new Map();
    for (const row of statusRows) {
      statusCountMap.set(row.status, Number(row.count || 0));
    }

    const statusBreakdown = ORDER_STATUSES.map((status) => {
      const value = statusCountMap.get(status) || 0;
      const percent = totalOrders > 0 ? Math.round((value / totalOrders) * 100) : 0;
      return { status, count: value, percent };
    });

    const rawSeries = Array.isArray(seriesResult?.rows) ? seriesResult.rows : [];
    const series = rawSeries.map((row) => {
      const parsedDate = new Date(`${row.date}T00:00:00Z`);
      const label =
        validRange === "7d"
          ? parsedDate.toLocaleDateString("en-IN", {
              weekday: "short",
              timeZone: "UTC",
            })
          : parsedDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            });
      return {
        date: row.date,
        label,
        revenue: Number(row.revenue || 0),
        orders: Number(row.orders || 0),
      };
    });

    const topCategories = topCategoryRows.map((row) => {
      const sales = salesByCategory.get(row.name) || {
        unitsSold: 0,
        salesRevenue: 0,
      };
      const productCount = Number(row.productCount || 0);
      return {
        name: row.name,
        productCount,
        sharePercent:
          totalProducts > 0
            ? Math.round((productCount / totalProducts) * 100)
            : 0,
        unitsSold: sales.unitsSold,
        salesRevenue: sales.salesRevenue,
      };
    });

    const funnel = [
      {
        stage: "Registered Users",
        note: "Synced accounts in store",
        count: totalUsers,
      },
      {
        stage: "Wishlist Savers",
        note: "Users with saved pieces",
        count: Number(wishlistUsersRow?.value || 0),
      },
      {
        stage: "Active Bags",
        note: "Users with items in bag",
        count: Number(activeCartUsersRow?.value || 0),
      },
      {
        stage: "Orders Placed",
        note: "Completed checkouts",
        count: totalOrders,
      },
    ];

    const payload = {
      success: true,
      data: {
        range: validRange,
        stats: {
          totalRevenue,
          totalOrders,
          totalUsers,
          totalProducts,
          totalSubscribers: Number(subscriberCountRow?.value || 0),
          avgOrderValue:
            nonCancelledCount > 0 ? totalRevenue / nonCancelledCount : 0,
        },
        series,
        statusBreakdown,
        topCategories,
        recentOrders: recentOrderRows.map((row) => ({
          ...row,
          totalAmount: Number(row.totalAmount || 0),
        })),
        funnel,
      },
    };
    await setCache(cacheKey, payload, ANALYTICS_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to load admin analytics:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin analytics",
    });
  }
};
