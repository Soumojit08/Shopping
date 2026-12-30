import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { womenProducts } from "../../db/schema.js";
import { invalidateCachePrefix } from "../../utils/cache.js";

const createProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(250),
  products: z.string().trim().min(1, "Category is required").max(120),
  brand: z.string().trim().min(1, "Brand is required").max(120),
  price: z.coerce.number().positive("Price must be greater than 0"),
  colour: z.string().trim().max(80).optional().default(""),
  img: z
    .string()
    .trim()
    .url("Image URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().max(5000).optional().default(""),
});

const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const invalidateProductCaches = async () => {
  await Promise.all([
    invalidateCachePrefix("products:"),
    invalidateCachePrefix("admin:analytics"),
  ]);
};

export const getAdminProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );
    const offset = (page - 1) * limit;

    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();
    const brand = String(req.query.brand || "").trim();
    const sort = String(req.query.sort || "newest").trim().toLowerCase();

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(womenProducts.name, pattern),
          ilike(womenProducts.brand, pattern),
          ilike(womenProducts.products, pattern),
          ilike(womenProducts.colour, pattern),
        ),
      );
    }
    if (category && category !== "all") {
      conditions.push(eq(womenProducts.products, category));
    }
    if (brand && brand !== "all") {
      conditions.push(eq(womenProducts.brand, brand));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    let orderByClauses;
    switch (sort) {
      case "price_asc":
        orderByClauses = [asc(sql`coalesce(${womenProducts.price}, 0)`), desc(womenProducts.pId)];
        break;
      case "price_desc":
        orderByClauses = [desc(sql`coalesce(${womenProducts.price}, 0)`), desc(womenProducts.pId)];
        break;
      case "rating_desc":
        orderByClauses = [
          desc(sql`nullif(${womenProducts.avgRating}, '')::numeric`),
          desc(womenProducts.pId),
        ];
        break;
      default:
        orderByClauses = [desc(womenProducts.pId)];
        break;
    }

    const [items, totalRows, categoryRows] = await Promise.all([
      db
        .select({
          pId: womenProducts.pId,
          name: womenProducts.name,
          category: womenProducts.products,
          brand: womenProducts.brand,
          price: womenProducts.price,
          colour: womenProducts.colour,
          img: womenProducts.img,
          ratingCount: womenProducts.ratingCount,
          avgRating: womenProducts.avgRating,
          description: womenProducts.description,
        })
        .from(womenProducts)
        .where(whereClause)
        .orderBy(...orderByClauses)
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(womenProducts).where(whereClause),
      db
        .select({
          category: womenProducts.products,
          count: count(),
        })
        .from(womenProducts)
        .where(sql`${womenProducts.products} is not null and ${womenProducts.products} <> ''`)
        .groupBy(womenProducts.products)
        .orderBy(desc(count()))
        .limit(20),
    ]);

    const total = Number(totalRows[0]?.value || 0);

    return res.status(200).json({
      success: true,
      data: items,
      categories: categoryRows.map((row) => ({
        name: row.category,
        count: Number(row.count || 0),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Failed to fetch admin products:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid product data",
      });
    }

    const { name, products, brand, price, colour, img, description } =
      parsed.data;

    const created = await db.transaction(async (tx) => {
      const [maxRow] = await tx
        .select({
          nextId: sql`coalesce(max(${womenProducts.pId}), 0) + 1`,
        })
        .from(womenProducts);

      const nextId = Number(maxRow?.nextId || 1);

      const [inserted] = await tx
        .insert(womenProducts)
        .values({
          pId: nextId,
          name,
          products,
          brand,
          price: price.toFixed(2),
          colour: colour || null,
          img: img || null,
          description: description || null,
          avgRating: null,
          ratingCount: null,
          pAttributes: null,
        })
        .returning({
          pId: womenProducts.pId,
          name: womenProducts.name,
          category: womenProducts.products,
          brand: womenProducts.brand,
          price: womenProducts.price,
          colour: womenProducts.colour,
          img: womenProducts.img,
          ratingCount: womenProducts.ratingCount,
          avgRating: womenProducts.avgRating,
          description: womenProducts.description,
        });

      return inserted;
    });

    await invalidateProductCaches();

    return res.status(201).json({
      success: true,
      message: "Product created",
      data: created,
    });
  } catch (error) {
    console.error("Failed to create product:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const pId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(pId) || pId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const parsed = updateProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid product update",
      });
    }

    const updates = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.products !== undefined) {
      updates.products = parsed.data.products;
    }
    if (parsed.data.brand !== undefined) updates.brand = parsed.data.brand;
    if (parsed.data.price !== undefined) {
      updates.price = parsed.data.price.toFixed(2);
    }
    if (parsed.data.colour !== undefined) {
      updates.colour = parsed.data.colour || null;
    }
    if (parsed.data.img !== undefined) updates.img = parsed.data.img || null;
    if (parsed.data.description !== undefined) {
      updates.description = parsed.data.description || null;
    }

    const [updated] = await db
      .update(womenProducts)
      .set(updates)
      .where(eq(womenProducts.pId, pId))
      .returning({
        pId: womenProducts.pId,
        name: womenProducts.name,
        category: womenProducts.products,
        brand: womenProducts.brand,
        price: womenProducts.price,
        colour: womenProducts.colour,
        img: womenProducts.img,
        ratingCount: womenProducts.ratingCount,
        avgRating: womenProducts.avgRating,
        description: womenProducts.description,
      });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await invalidateProductCaches();

    return res.status(200).json({
      success: true,
      message: "Product updated",
      data: updated,
    });
  } catch (error) {
    console.error("Failed to update product:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

export const deleteAdminProduct = async (req, res) => {
  try {
    const pId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(pId) || pId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const [deleted] = await db
      .delete(womenProducts)
      .where(eq(womenProducts.pId, pId))
      .returning({ pId: womenProducts.pId });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await invalidateProductCaches();

    return res.status(200).json({
      success: true,
      message: "Product deleted",
      data: deleted,
    });
  } catch (error) {
    console.error("Failed to delete product:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
