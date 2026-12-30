import { count } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";
import {
  buildProductFilterConditions,
  parseAppliedFilters,
  resolveOrderBy,
} from "../../utils/productFilters.js";

const LIST_CACHE_TTL_SECONDS = 300;

const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );
    const offset = (page - 1) * limit;

    const applied = parseAppliedFilters(req.query);
    const cacheKey = buildCacheKey("products:list", {
      page,
      limit,
      ...applied,
    });

    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const whereClause = buildProductFilterConditions(applied);
    const orderByClauses = resolveOrderBy(applied.sort);

    const [items, totalResult] = await Promise.all([
      db
        .select()
        .from(womenProducts)
        .where(whereClause)
        .orderBy(...orderByClauses)
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(womenProducts).where(whereClause),
    ]);

    const total = Number(totalResult[0]?.total ?? 0);

    const payload = {
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      appliedFilters: applied,
    };

    await setCache(cacheKey, payload, LIST_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch products:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export default getAllProducts;
