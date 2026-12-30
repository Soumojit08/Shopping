import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";

const SEARCH_CACHE_TTL_SECONDS = 300;

const sanitizeQuery = (raw) =>
  String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 80);

const normalizeRow = (row) => ({
  pId: Number(row.pId),
  name: row.name,
  products: row.products,
  brand: row.brand,
  colour: row.colour,
  price: row.price,
  img: row.img,
  avgRating: row.avgRating,
  ratingCount: row.ratingCount,
  score: row.score !== undefined ? Number(Number(row.score).toFixed(3)) : null,
});

const fetchPopularFallback = async (limit) => {
  const result = await db.execute(sql`
    SELECT
      p_id AS "pId",
      name,
      products,
      brand,
      colour,
      price,
      img,
      avg_rating AS "avgRating",
      "ratingCount"
    FROM "women-products"
    WHERE img IS NOT NULL AND TRIM(img) <> ''
    ORDER BY
      CASE WHEN avg_rating ~ '^[0-9]+(\\.[0-9]+)?$' THEN avg_rating::double precision ELSE 0 END DESC,
      CASE WHEN "ratingCount" ~ '^[0-9]+(\\.[0-9]+)?$' THEN "ratingCount"::double precision ELSE 0 END DESC,
      p_id ASC
    LIMIT ${limit}
  `);
  return result.rows.map(normalizeRow);
};

const searchProducts = async (req, res) => {
  try {
    const query = sanitizeQuery(req.query.q);
    const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));

    const cacheKey = buildCacheKey("products:search", { q: query, limit });
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    // Empty query -> return popular picks
    if (!query) {
      const items = await fetchPopularFallback(limit);
      const payload = {
        success: true,
        query: "",
        mode: "popular",
        data: items,
        suggestions: ["Jacket", "Top", "Jeans", "Kurta", "Saree"],
      };
      await setCache(cacheKey, payload, SEARCH_CACHE_TTL_SECONDS);
      res.set("X-Cache", "MISS");
      return res.status(200).json(payload);
    }

    const qLower = query.toLowerCase();
    const pattern = `%${qLower}%`;
    const tokens = qLower
      .split(" ")
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
      .slice(0, 5);

    const tokenConditions =
      tokens.length > 0
        ? sql.join(
            tokens.map((tok) => {
              const tokPat = `%${tok}%`;
              return sql`(
                LOWER(coalesce(name, '')) LIKE ${tokPat}
                OR LOWER(coalesce(brand, '')) LIKE ${tokPat}
                OR LOWER(coalesce(products, '')) LIKE ${tokPat}
                OR LOWER(coalesce(colour, '')) LIKE ${tokPat}
                OR similarity(LOWER(coalesce(name, '')), ${tok}) >= 0.25
                OR similarity(LOWER(coalesce(products, '')), ${tok}) >= 0.35
                OR similarity(LOWER(coalesce(brand, '')), ${tok}) >= 0.35
                OR similarity(LOWER(coalesce(colour, '')), ${tok}) >= 0.4
              )`;
            }),
            sql` OR `,
          )
        : sql`FALSE`;

    const tokenMatchScore =
      tokens.length > 0
        ? sql.join(
            tokens.map((tok) => {
              const tokPat = `%${tok}%`;
              return sql`(
                CASE WHEN LOWER(coalesce(name, '')) LIKE ${tokPat} THEN 0.5 ELSE 0 END +
                CASE WHEN LOWER(coalesce(products, '')) LIKE ${tokPat} THEN 0.4 ELSE 0 END +
                CASE WHEN LOWER(coalesce(brand, '')) LIKE ${tokPat} THEN 0.4 ELSE 0 END +
                CASE WHEN LOWER(coalesce(colour, '')) LIKE ${tokPat} THEN 0.25 ELSE 0 END
              )`;
            }),
            sql` + `,
          )
        : sql`0`;

    // Stage 1: exact + multi-token + pg_trgm fuzzy ranking
    const matchedResult = await db.execute(sql`
      WITH scored AS (
        SELECT
          p_id AS "pId",
          name,
          products,
          brand,
          colour,
          price,
          img,
          avg_rating AS "avgRating",
          "ratingCount",
          (
            CASE WHEN LOWER(coalesce(name, '')) LIKE ${pattern} THEN 2.0 ELSE 0 END +
            CASE WHEN LOWER(coalesce(products, '')) = ${qLower} THEN 1.6
                 WHEN LOWER(coalesce(products, '')) LIKE ${pattern} THEN 1.0 ELSE 0 END +
            CASE WHEN LOWER(coalesce(brand, '')) LIKE ${pattern} THEN 1.0 ELSE 0 END +
            CASE WHEN LOWER(coalesce(colour, '')) LIKE ${pattern} THEN 0.6 ELSE 0 END +
            (${tokenMatchScore}) +
            GREATEST(
              similarity(LOWER(coalesce(name, '')), ${qLower}),
              similarity(LOWER(coalesce(products, '')), ${qLower}),
              similarity(LOWER(coalesce(brand, '')), ${qLower}),
              similarity(LOWER(coalesce(colour, '')), ${qLower})
            )
          ) AS score,
          (
            LOWER(coalesce(name, '')) LIKE ${pattern}
            OR LOWER(coalesce(products, '')) LIKE ${pattern}
            OR LOWER(coalesce(brand, '')) LIKE ${pattern}
            OR LOWER(coalesce(colour, '')) LIKE ${pattern}
          ) AS is_exact
        FROM "women-products"
        WHERE
          LOWER(coalesce(name, '')) LIKE ${pattern}
          OR LOWER(coalesce(products, '')) LIKE ${pattern}
          OR LOWER(coalesce(brand, '')) LIKE ${pattern}
          OR LOWER(coalesce(colour, '')) LIKE ${pattern}
          OR similarity(LOWER(coalesce(name, '')), ${qLower}) >= 0.2
          OR similarity(LOWER(coalesce(products, '')), ${qLower}) >= 0.3
          OR similarity(LOWER(coalesce(brand, '')), ${qLower}) >= 0.3
          OR similarity(LOWER(coalesce(colour, '')), ${qLower}) >= 0.35
          OR (${tokenConditions})
      )
      SELECT *
      FROM scored
      ORDER BY
        is_exact DESC,
        score DESC,
        CASE WHEN "avgRating" ~ '^[0-9]+(\\.[0-9]+)?$' THEN "avgRating"::double precision ELSE 0 END DESC,
        "pId" ASC
      LIMIT ${limit}
    `);

    let items = matchedResult.rows.map(normalizeRow);
    let mode = "exact";

    if (items.length > 0) {
      const hasExact = matchedResult.rows.some((row) => Boolean(row.is_exact));
      mode = hasExact ? "exact" : "fuzzy";
    } else {
      // Stage 2: guaranteed fallback picks when nothing matches
      items = await fetchPopularFallback(limit);
      mode = "fallback";
    }

    // Build quick category suggestions from matched/popular items
    const suggestions = [];
    const seen = new Set();
    for (const item of items) {
      if (item.products && !seen.has(item.products.toLowerCase())) {
        seen.add(item.products.toLowerCase());
        suggestions.push(item.products);
        if (suggestions.length >= 4) break;
      }
    }

    const payload = {
      success: true,
      query,
      mode,
      data: items,
      suggestions,
    };

    await setCache(cacheKey, payload, SEARCH_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to search products:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to search products",
    });
  }
};

export default searchProducts;
