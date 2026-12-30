import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";

const FEATURED_CACHE_TTL_SECONDS = 600;
const DEFAULT_CATEGORIES = ["Jacket", "Top", "Jeans", "Kurta"];

const parseCategories = (raw) => {
  if (typeof raw !== "string" || !raw.trim()) return DEFAULT_CATEGORIES;
  const list = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
  return list.length > 0 ? list : DEFAULT_CATEGORIES;
};

const getFeaturedProducts = async (req, res) => {
  try {
    const requestedCategories = parseCategories(req.query.categories);
    const cacheKey = buildCacheKey("products:featured", {
      categories: requestedCategories,
    });

    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const categoriesSql = sql.join(
      requestedCategories.map((cat) => sql`${cat.toLowerCase()}`),
      sql`, `,
    );

    const featuredResult = await db.execute(sql`
      WITH ranked AS (
        SELECT
          p_id AS "pId",
          name,
          products,
          price,
          colour,
          brand,
          img,
          "ratingCount",
          avg_rating AS "avgRating",
          description,
          p_attributes AS "pAttributes",
          ROW_NUMBER() OVER (
            PARTITION BY LOWER(products)
            ORDER BY
              CASE WHEN avg_rating ~ '^[0-9]+(\\.[0-9]+)?$' THEN avg_rating::double precision ELSE 0 END DESC,
              CASE WHEN "ratingCount" ~ '^[0-9]+(\\.[0-9]+)?$' THEN "ratingCount"::double precision ELSE 0 END DESC,
              p_id ASC
          ) AS rn
        FROM "women-products"
        WHERE LOWER(products) IN (${categoriesSql})
          AND img IS NOT NULL
          AND TRIM(img) <> ''
          AND price IS NOT NULL
      )
      SELECT
        "pId",
        name,
        products,
        price,
        colour,
        brand,
        img,
        "ratingCount",
        "avgRating",
        description,
        "pAttributes"
      FROM ranked
      WHERE rn = 1
      ORDER BY "pId" ASC
    `);

    const items = featuredResult.rows.map((row) => ({
      ...row,
      pId: Number(row.pId),
    }));

    // Preserve requested category ordering
    const orderMap = new Map(
      requestedCategories.map((cat, idx) => [cat.toLowerCase(), idx]),
    );
    items.sort(
      (a, b) =>
        (orderMap.get(String(a.products || "").toLowerCase()) ?? 99) -
        (orderMap.get(String(b.products || "").toLowerCase()) ?? 99),
    );

    const payload = {
      success: true,
      data: items,
    };

    await setCache(cacheKey, payload, FEATURED_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch featured products:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch featured products",
    });
  }
};

export default getFeaturedProducts;
