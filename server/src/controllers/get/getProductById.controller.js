import { and, asc, eq, ne, or } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";
import { buildCacheKey, getCache, setCache } from "../../utils/cache.js";

const DETAIL_CACHE_TTL_SECONDS = 600;

const getProductById = async (req, res) => {
  try {
    const productId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const cacheKey = buildCacheKey("products:detail", { id: productId });
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const result = await db
      .select()
      .from(womenProducts)
      .where(eq(womenProducts.pId, productId))
      .limit(1);

    const product = result[0];
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const relatedConditions = [];
    if (product.products) {
      relatedConditions.push(eq(womenProducts.products, product.products));
    }
    if (product.brand) {
      relatedConditions.push(eq(womenProducts.brand, product.brand));
    }

    const related =
      relatedConditions.length > 0
        ? await db
            .select()
            .from(womenProducts)
            .where(
              and(ne(womenProducts.pId, productId), or(...relatedConditions)),
            )
            .orderBy(asc(womenProducts.pId))
            .limit(4)
        : [];

    const payload = {
      success: true,
      data: product,
      related,
    };

    await setCache(cacheKey, payload, DETAIL_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to fetch product:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

export default getProductById;
