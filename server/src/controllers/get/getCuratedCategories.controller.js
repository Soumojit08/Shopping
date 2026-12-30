import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";

const CURATED_CACHE_TTL_SECONDS = 600;

const CATEGORY_META = {
  jacket: {
    slug: "Jacket",
    title: "Jackets",
    subtitle: "Structured layers, cropped silhouettes & evening coats.",
  },
  top: {
    slug: "Top",
    title: "Tops",
    subtitle: "Elevated everyday blouses, draped knits & crisp staples.",
  },
  jeans: {
    slug: "Jeans",
    title: "Jeans",
    subtitle: "Relaxed straight legs, high-rise cuts & structured denim.",
  },
};

const DEFAULT_CATEGORIES = ["Jacket", "Top", "Jeans"];

const parseCategories = (raw) => {
  if (typeof raw !== "string" || !raw.trim()) return DEFAULT_CATEGORIES;
  const list = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
  return list.length > 0 ? list : DEFAULT_CATEGORIES;
};

const getCuratedCategories = async (req, res) => {
  try {
    const requested = parseCategories(req.query.categories);
    const cacheKey = buildCacheKey("products:curated", {
      categories: requested,
    });

    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const categoriesSql = sql.join(
      requested.map((cat) => sql`${cat.toLowerCase()}`),
      sql`, `,
    );

    const [countsResult, topItemsResult] = await Promise.all([
      db.execute(sql`
        SELECT
          LOWER(products) AS key,
          MAX(products) AS label,
          COUNT(*)::int AS count
        FROM "women-products"
        WHERE LOWER(products) IN (${categoriesSql})
        GROUP BY LOWER(products)
      `),
      db.execute(sql`
        WITH ranked AS (
          SELECT
            LOWER(products) AS key,
            p_id AS "pId",
            name,
            brand,
            price,
            img,
            avg_rating AS "avgRating",
            "ratingCount",
            ROW_NUMBER() OVER (
              PARTITION BY LOWER(products)
              ORDER BY
                CASE WHEN "ratingCount" ~ '^[0-9]+(\\.[0-9]+)?$' THEN "ratingCount"::double precision ELSE 0 END DESC,
                CASE WHEN avg_rating ~ '^[0-9]+(\\.[0-9]+)?$' THEN avg_rating::double precision ELSE 0 END DESC,
                p_id ASC
            ) AS rn
          FROM "women-products"
          WHERE LOWER(products) IN (${categoriesSql})
            AND img IS NOT NULL
            AND TRIM(img) <> ''
            AND price IS NOT NULL
        )
        SELECT key, "pId", name, brand, price, img, "avgRating", "ratingCount"
        FROM ranked
        WHERE rn = 1
      `),
    ]);

    const countMap = new Map(
      countsResult.rows.map((row) => [row.key, row]),
    );
    const itemMap = new Map(
      topItemsResult.rows.map((row) => [
        row.key,
        { ...row, pId: Number(row.pId) },
      ]),
    );

    const data = requested.map((cat, idx) => {
      const key = cat.toLowerCase();
      const meta = CATEGORY_META[key] || {
        slug: cat,
        title: cat,
        subtitle: `Explore our curated ${cat.toLowerCase()} edit.`,
      };
      const countRow = countMap.get(key);
      const featuredItem = itemMap.get(key) || null;

      return {
        index: String(idx + 1).padStart(2, "0"),
        slug: countRow?.label || meta.slug,
        title: meta.title,
        subtitle: meta.subtitle,
        count: countRow?.count ?? 0,
        featuredItem,
      };
    });

    const payload = {
      success: true,
      data,
    };

    await setCache(cacheKey, payload, CURATED_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch curated categories:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch curated categories",
    });
  }
};

export default getCuratedCategories;
