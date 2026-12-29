import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";

const getProductFilters = async (req, res) => {
  try {
    const [brandsResult, coloursResult, priceResult] = await Promise.all([
      db.execute(sql`
        SELECT brand AS label, COUNT(*)::int AS count
        FROM "women-products"
        WHERE brand IS NOT NULL AND brand <> ''
        GROUP BY brand
        ORDER BY count DESC, brand ASC
        LIMIT 20
      `),
      db.execute(sql`
        SELECT colour AS label, COUNT(*)::int AS count
        FROM "women-products"
        WHERE colour IS NOT NULL AND colour <> ''
        GROUP BY colour
        ORDER BY count DESC, colour ASC
        LIMIT 16
      `),
      db.execute(sql`
        SELECT
          COALESCE(FLOOR(MIN(price)), 0)::int AS min_price,
          COALESCE(CEIL(MAX(price)), 0)::int AS max_price,
          COUNT(*)::int AS total_products
        FROM "women-products"
        WHERE price IS NOT NULL
      `),
    ]);

    const priceRow = priceResult.rows[0] || {
      min_price: 0,
      max_price: 10000,
      total_products: 0,
    };

    return res.status(200).json({
      success: true,
      data: {
        brands: brandsResult.rows,
        colours: coloursResult.rows,
        priceRange: {
          min: priceRow.min_price,
          max: priceRow.max_price,
        },
        totalProducts: priceRow.total_products,
      },
    });
  } catch (error) {
    console.error("Failed to fetch product filters:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product filters",
    });
  }
};

export default getProductFilters;
