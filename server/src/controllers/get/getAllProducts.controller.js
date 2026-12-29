import { and, asc, count, desc, gte, ilike, lte, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";

const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );
    const offset = (page - 1) * limit;

    const conditions = [];

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(womenProducts.name, pattern),
          ilike(womenProducts.brand, pattern),
          ilike(womenProducts.products, pattern),
        ),
      );
    }

    const brand =
      typeof req.query.brand === "string" ? req.query.brand.trim() : "";
    if (brand) {
      conditions.push(ilike(womenProducts.brand, brand));
    }

    const colour =
      typeof req.query.colour === "string" ? req.query.colour.trim() : "";
    if (colour) {
      conditions.push(ilike(womenProducts.colour, colour));
    }

    if (req.query.minPrice !== undefined && req.query.minPrice !== "") {
      const minPrice = Number(req.query.minPrice);
      if (Number.isFinite(minPrice)) {
        conditions.push(gte(womenProducts.price, String(minPrice)));
      }
    }

    if (req.query.maxPrice !== undefined && req.query.maxPrice !== "") {
      const maxPrice = Number(req.query.maxPrice);
      if (Number.isFinite(maxPrice)) {
        conditions.push(lte(womenProducts.price, String(maxPrice)));
      }
    }

    if (req.query.minRating !== undefined && req.query.minRating !== "") {
      const minRating = Number(req.query.minRating);
      if (Number.isFinite(minRating)) {
        conditions.push(
          sql`CASE WHEN ${womenProducts.avgRating} ~ '^[0-9]+(\\.[0-9]+)?$' THEN ${womenProducts.avgRating}::double precision ELSE 0 END >= ${minRating}`,
        );
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const sort =
      typeof req.query.sort === "string" ? req.query.sort.trim() : "default";

    let orderByClauses = [asc(womenProducts.pId)];
    if (sort === "price_asc") {
      orderByClauses = [
        sql`${womenProducts.price} ASC NULLS LAST`,
        asc(womenProducts.pId),
      ];
    } else if (sort === "price_desc") {
      orderByClauses = [
        sql`${womenProducts.price} DESC NULLS LAST`,
        asc(womenProducts.pId),
      ];
    } else if (sort === "rating_desc") {
      orderByClauses = [
        desc(
          sql`CASE WHEN ${womenProducts.avgRating} ~ '^[0-9]+(\\.[0-9]+)?$' THEN ${womenProducts.avgRating}::double precision ELSE 0 END`,
        ),
        asc(womenProducts.pId),
      ];
    }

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

    return res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch products:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export default getAllProducts;
