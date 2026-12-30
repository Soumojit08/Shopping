import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { orders, users } from "../../db/schema.js";
import { invalidateCachePrefix } from "../../utils/cache.js";
import { invalidateUserCache } from "../../utils/user.js";

const VALID_ROLES = ["user", "admin"];

const updateRoleSchema = z.object({
  role: z.enum(VALID_ROLES),
});

export const getAdminUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );
    const offset = (page - 1) * limit;

    const search = String(req.query.search || "").trim();
    const role = String(req.query.role || "").trim().toLowerCase();

    const conditions = [];
    if (VALID_ROLES.includes(role)) {
      conditions.push(eq(users.role, role));
    }
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(ilike(users.email, pattern), ilike(users.fullName, pattern)),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, totalRows, roleSummaryRows] = await Promise.all([
      db
        .select({
          id: users.id,
          clerkId: users.clerkId,
          email: users.email,
          fullName: users.fullName,
          phone: users.phone,
          avatarUrl: users.avatarUrl,
          role: users.role,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
          orderCount: sql`count(${orders.id})::int`,
          totalSpent: sql`coalesce(sum(CASE WHEN ${orders.status} <> 'cancelled' THEN ${orders.totalAmount} ELSE 0 END), 0)`,
        })
        .from(users)
        .leftJoin(orders, eq(orders.userId, users.id))
        .where(whereClause)
        .groupBy(users.id)
        .orderBy(desc(users.createdAt), desc(users.id))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(users).where(whereClause),
      db
        .select({
          role: users.role,
          count: count(),
        })
        .from(users)
        .groupBy(users.role),
    ]);

    const summary = { total: 0, admins: 0, customers: 0 };
    for (const row of roleSummaryRows) {
      const qty = Number(row.count || 0);
      summary.total += qty;
      if (row.role === "admin") summary.admins = qty;
      if (row.role === "user") summary.customers = qty;
    }

    const total = Number(totalRows[0]?.value || 0);

    await Promise.all([
      invalidateUserCache(updated.clerkId),
      invalidateCachePrefix("admin:analytics"),
    ]);

    return res.status(200).json({
      success: true,
      data: rows.map((row) => ({
        ...row,
        orderCount: Number(row.orderCount || 0),
        totalSpent: Number(row.totalSpent || 0),
      })),
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Failed to fetch admin users:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

export const updateAdminUserRole = async (req, res) => {
  try {
    const targetId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(targetId) || targetId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const parsed = updateRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'user' or 'admin'",
      });
    }

    if (targetId === req.appUser.id && parsed.data.role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "You cannot remove admin access from your own account",
      });
    }

    const [updated] = await db
      .update(users)
      .set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(users.id, targetId))
      .returning({
        id: users.id,
        clerkId: users.clerkId,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        avatarUrl: users.avatarUrl,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await Promise.all([
      invalidateUserCache(updated.clerkId),
      invalidateCachePrefix("admin:analytics"),
    ]);

    return res.status(200).json({
      success: true,
      message: `Updated role to ${updated.role}`,
      data: updated,
    });
  } catch (error) {
    console.error("Failed to update user role:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update user role",
    });
  }
};
