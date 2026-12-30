import { and, asc, desc, gte, ilike, lte, or, sql } from "drizzle-orm";
import { womenProducts } from "../db/schema.js";

export const SORT_OPTIONS = [
  { value: "default", label: "Featured" },
  { value: "popular", label: "Most Popular" },
  { value: "rating_desc", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export const RATING_THRESHOLDS = [
  { value: "4.5", label: "4.5 & above", min: 4.5 },
  { value: "4", label: "4.0 & above", min: 4.0 },
  { value: "3.5", label: "3.5 & above", min: 3.5 },
];

export const NUMERIC_RATING_SQL = sql`CASE WHEN ${womenProducts.avgRating} ~ '^[0-9]+(\\.[0-9]+)?$' THEN ${womenProducts.avgRating}::double precision ELSE 0 END`;

export const NUMERIC_RATING_COUNT_SQL = sql`CASE WHEN ${womenProducts.ratingCount} ~ '^[0-9]+(\\.[0-9]+)?$' THEN ${womenProducts.ratingCount}::double precision ELSE 0 END`;

export const parseMultiValue = (raw) => {
  if (typeof raw !== "string") return [];
  return [
    ...new Set(
      raw
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
};

export const parseAppliedFilters = (query = {}) => {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const categories = parseMultiValue(query.category);
  const brands = parseMultiValue(query.brand);
  const colours = parseMultiValue(query.colour);

  const minPrice =
    query.minPrice !== undefined &&
    query.minPrice !== "" &&
    Number.isFinite(Number(query.minPrice))
      ? Number(query.minPrice)
      : null;

  const maxPrice =
    query.maxPrice !== undefined &&
    query.maxPrice !== "" &&
    Number.isFinite(Number(query.maxPrice))
      ? Number(query.maxPrice)
      : null;

  const minRating =
    query.minRating !== undefined &&
    query.minRating !== "" &&
    Number.isFinite(Number(query.minRating))
      ? Number(query.minRating)
      : null;

  const rawSort = typeof query.sort === "string" ? query.sort.trim() : "default";
  const sort = SORT_OPTIONS.some((option) => option.value === rawSort)
    ? rawSort
    : "default";

  return {
    search,
    categories,
    brands,
    colours,
    minPrice,
    maxPrice,
    minRating,
    sort,
  };
};

export const buildProductFilterConditions = (applied, exclude = []) => {
  const conditions = [];
  const skip = new Set(exclude);

  if (!skip.has("search") && applied.search) {
    const pattern = `%${applied.search}%`;
    conditions.push(
      or(
        ilike(womenProducts.name, pattern),
        ilike(womenProducts.brand, pattern),
        ilike(womenProducts.products, pattern),
      ),
    );
  }

  if (!skip.has("category") && applied.categories.length > 0) {
    const categoryMatchers = applied.categories.map((item) =>
      ilike(womenProducts.products, item),
    );
    conditions.push(
      categoryMatchers.length === 1
        ? categoryMatchers[0]
        : or(...categoryMatchers),
    );
  }

  if (!skip.has("brand") && applied.brands.length > 0) {
    const brandMatchers = applied.brands.map((item) =>
      ilike(womenProducts.brand, item),
    );
    conditions.push(
      brandMatchers.length === 1 ? brandMatchers[0] : or(...brandMatchers),
    );
  }

  if (!skip.has("colour") && applied.colours.length > 0) {
    const colourMatchers = applied.colours.map((item) =>
      ilike(womenProducts.colour, item),
    );
    conditions.push(
      colourMatchers.length === 1 ? colourMatchers[0] : or(...colourMatchers),
    );
  }

  if (!skip.has("price") && applied.minPrice !== null) {
    conditions.push(gte(womenProducts.price, String(applied.minPrice)));
  }

  if (!skip.has("price") && applied.maxPrice !== null) {
    conditions.push(lte(womenProducts.price, String(applied.maxPrice)));
  }

  if (!skip.has("rating") && applied.minRating !== null) {
    conditions.push(sql`${NUMERIC_RATING_SQL} >= ${applied.minRating}`);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
};

export const resolveOrderBy = (sort) => {
  switch (sort) {
    case "price_asc":
      return [
        sql`${womenProducts.price} ASC NULLS LAST`,
        asc(womenProducts.pId),
      ];
    case "price_desc":
      return [
        sql`${womenProducts.price} DESC NULLS LAST`,
        asc(womenProducts.pId),
      ];
    case "rating_desc":
      return [desc(NUMERIC_RATING_SQL), asc(womenProducts.pId)];
    case "popular":
      return [desc(NUMERIC_RATING_COUNT_SQL), asc(womenProducts.pId)];
    default:
      return [asc(womenProducts.pId)];
  }
};
