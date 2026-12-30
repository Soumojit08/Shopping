import { and, desc, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";
import {
  buildProductFilterConditions,
  parseAppliedFilters,
} from "../../utils/productFilters.js";

const createFacetController = (column, excludeKey, defaultLimit) => async (req, res) => {
  try {
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || defaultLimit),
    );
    const applied = parseAppliedFilters(req.query);
    const baseWhere = buildProductFilterConditions(applied, [excludeKey]);
    const nonEmpty = and(isNotNull(column), ne(sql`TRIM(${column})`, ""));
    const whereClause = baseWhere ? and(baseWhere, nonEmpty) : nonEmpty;

    const rows = await db
      .select({
        label: column,
        count: sql`COUNT(*)::int`,
      })
      .from(womenProducts)
      .where(whereClause)
      .groupBy(column)
      .orderBy(desc(sql`COUNT(*)`), column)
      .limit(limit);

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error(`Failed to fetch ${excludeKey} filters:`, error.message);
    return res.status(500).json({
      success: false,
      message: `Failed to fetch ${excludeKey} filters`,
    });
  }
};

export const getCategories = createFacetController(
  womenProducts.products,
  "category",
  30,
);
export const getBrands = createFacetController(
  womenProducts.brand,
  "brand",
  30,
);
export const getColours = createFacetController(
  womenProducts.colour,
  "colour",
  30,
);
