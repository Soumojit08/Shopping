import { desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { wishlistItems, womenProducts } from "../db/schema.js";

export const getFormattedWishlist = async (userId) => {
  const rows = await db
    .select({
      id: wishlistItems.id,
      productId: wishlistItems.productId,
      createdAt: wishlistItems.createdAt,
      pId: womenProducts.pId,
      name: womenProducts.name,
      brand: womenProducts.brand,
      products: womenProducts.products,
      price: womenProducts.price,
      colour: womenProducts.colour,
      img: womenProducts.img,
      ratingCount: womenProducts.ratingCount,
      avgRating: womenProducts.avgRating,
    })
    .from(wishlistItems)
    .innerJoin(womenProducts, eq(wishlistItems.productId, womenProducts.pId))
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt), desc(wishlistItems.id));

  return {
    items: rows,
    itemCount: rows.length,
  };
};
