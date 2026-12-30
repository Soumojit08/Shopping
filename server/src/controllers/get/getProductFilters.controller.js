import { and, count, desc, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";
import {
  buildProductFilterConditions,
  NUMERIC_RATING_SQL,
  parseAppliedFilters,
  RATING_THRESHOLDS,
  SORT_OPTIONS,
} from "../../utils/productFilters.js";

const FILTERS_CACHE_TTL_SECONDS = 600;

const withNonEmpty = (baseWhere, column) => {
  const nonEmpty = and(isNotNull(column), ne(sql`TRIM(${column})`, ""));
  return baseWhere ? and(baseWhere, nonEmpty) : nonEmpty;
};

const getProductFilters = async (req, res) => {
  try {
    const applied = parseAppliedFilters(req.query);
    const cacheKey = buildCacheKey("products:filters", applied);

    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const fullWhere = buildProductFilterConditions(applied);
    const categoryWhere = buildProductFilterConditions(applied, ["category"]);
    const brandWhere = buildProductFilterConditions(applied, ["brand"]);
    const colourWhere = buildProductFilterConditions(applied, ["colour"]);
    const ratingWhere = buildProductFilterConditions(applied, ["rating"]);

    const [
      categoryRows,
      brandRows,
      colourRows,
      priceBoundsRows,
      ratingRows,
      totalRows,
      globalStatsRows,
    ] = await Promise.all([
      db
        .select({
          label: womenProducts.products,
          count: sql`COUNT(*)::int`,
        })
        .from(womenProducts)
        .where(withNonEmpty(categoryWhere, womenProducts.products))
        .groupBy(womenProducts.products)
        .orderBy(desc(sql`COUNT(*)`), womenProducts.products)
        .limit(20),

      db
        .select({
          label: womenProducts.brand,
          count: sql`COUNT(*)::int`,
        })
        .from(womenProducts)
        .where(withNonEmpty(brandWhere, womenProducts.brand))
        .groupBy(womenProducts.brand)
        .orderBy(desc(sql`COUNT(*)`), womenProducts.brand)
        .limit(25),

      db
        .select({
          label: womenProducts.colour,
          count: sql`COUNT(*)::int`,
        })
        .from(womenProducts)
        .where(withNonEmpty(colourWhere, womenProducts.colour))
        .groupBy(womenProducts.colour)
        .orderBy(desc(sql`COUNT(*)`), womenProducts.colour)
        .limit(20),

      db
        .select({
          min: sql`COALESCE(FLOOR(MIN(${womenProducts.price})), 0)::int`,
          max: sql`COALESCE(CEIL(MAX(${womenProducts.price})), 0)::int`,
        })
        .from(womenProducts)
        .where(isNotNull(womenProducts.price)),

      db
        .select({
          gte45: sql`COUNT(*) FILTER (WHERE ${NUMERIC_RATING_SQL} >= 4.5)::int`,
          gte40: sql`COUNT(*) FILTER (WHERE ${NUMERIC_RATING_SQL} >= 4.0)::int`,
          gte35: sql`COUNT(*) FILTER (WHERE ${NUMERIC_RATING_SQL} >= 3.5)::int`,
        })
        .from(womenProducts)
        .where(ratingWhere),

      db.select({ total: count() }).from(womenProducts).where(fullWhere),

      db
        .select({
          total: sql`COUNT(*)::int`,
          under2000: sql`COUNT(*) FILTER (WHERE ${womenProducts.price} <= 2000)::int`,
          topRated: sql`COUNT(*) FILTER (WHERE ${NUMERIC_RATING_SQL} >= 4.5)::int`,
        })
        .from(womenProducts),
    ]);

    const priceBounds = priceBoundsRows[0] || { min: 0, max: 10000 };
    const ratingCounts = ratingRows[0] || { gte45: 0, gte40: 0, gte35: 0 };
    const globalStats = globalStatsRows[0] || {
      total: 0,
      under2000: 0,
      topRated: 0,
    };

    const countByRating = {
      4.5: ratingCounts.gte45,
      4: ratingCounts.gte40,
      3.5: ratingCounts.gte35,
    };

    const ratings = RATING_THRESHOLDS.map((item) => ({
      value: item.value,
      label: item.label,
      count: countByRating[item.value] ?? 0,
    }));

    const quickFilters = [
      {
        key: "all",
        label: "All pieces",
        params: {},
        count: globalStats.total,
      },
      {
        key: "under_2000",
        label: "Under ₹2,000",
        params: { minPrice: "", maxPrice: "2000" },
        count: globalStats.under2000,
      },
      {
        key: "top_rated",
        label: "Top rated 4.5+",
        params: { minRating: "4.5" },
        count: globalStats.topRated,
      },
    ];

    const payload = {
      success: true,
      data: {
        categories: categoryRows,
        brands: brandRows,
        colours: colourRows,
        priceRange: {
          min: priceBounds.min,
          max: priceBounds.max,
        },
        ratings,
        sortOptions: SORT_OPTIONS,
        quickFilters,
        totalProducts: Number(totalRows[0]?.total ?? 0),
        appliedFilters: applied,
      },
    };

    await setCache(cacheKey, payload, FILTERS_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch product filters:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product filters",
    });
  }
};

export default getProductFilters;
