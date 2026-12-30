import { and, asc, eq, ne, or } from "drizzle-orm";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";

const getProductById = async (req, res) => {
  try {
    const productId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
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

    return res.status(200).json({
      success: true,
      data: product,
      related,
    });
  } catch (error) {
    console.error("Failed to fetch product:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

export default getProductById;
