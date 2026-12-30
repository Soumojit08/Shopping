import { asc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { cartItems, carts, womenProducts } from "../db/schema.js";
import { syncClerkUser } from "./user.js";

export const FREE_SHIPPING_THRESHOLD = 2000;
export const FLAT_SHIPPING_FEE = 99;
export const MAX_ITEM_QUANTITY = 20;

export const getOrCreateUserByClerk = async (profile) => {
  const { user } = await syncClerkUser(profile);
  return user;
};

export const getOrCreateCart = async (userId) => {
  const existing = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId))
    .limit(1);

  if (existing[0]) {
    return existing[0];
  }

  const [created] = await db
    .insert(carts)
    .values({ userId })
    .onConflictDoNothing()
    .returning();

  if (created) {
    return created;
  }

  const [fallback] = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId))
    .limit(1);

  return fallback;
};

export const getFormattedCart = async (cartId) => {
  const rows = await db
    .select({
      id: cartItems.id,
      cartId: cartItems.cartId,
      productId: cartItems.productId,
      size: cartItems.size,
      colour: cartItems.colour,
      quantity: cartItems.quantity,
      unitPrice: cartItems.unitPrice,
      createdAt: cartItems.createdAt,
      updatedAt: cartItems.updatedAt,
      productName: womenProducts.name,
      productBrand: womenProducts.brand,
      productType: womenProducts.products,
      productImg: womenProducts.img,
      productColour: womenProducts.colour,
      currentPrice: womenProducts.price,
    })
    .from(cartItems)
    .innerJoin(womenProducts, eq(cartItems.productId, womenProducts.pId))
    .where(eq(cartItems.cartId, cartId))
    .orderBy(asc(cartItems.createdAt), asc(cartItems.id));

  let itemCount = 0;
  let subtotal = 0;

  const items = rows.map((row) => {
    const unitPrice = Number(row.currentPrice ?? row.unitPrice ?? 0);
    const lineTotal = unitPrice * row.quantity;
    itemCount += row.quantity;
    subtotal += lineTotal;

    return {
      id: row.id,
      productId: row.productId,
      name: row.productName,
      brand: row.productBrand,
      category: row.productType,
      img: row.productImg,
      colour: row.colour || row.productColour,
      size: row.size,
      quantity: row.quantity,
      unitPrice,
      lineTotal,
    };
  });

  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING_FEE;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );

  return {
    cartId,
    items,
    summary: {
      itemCount,
      subtotal,
      shippingFee,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      remainingForFreeShipping,
      total: subtotal + shippingFee,
      currency: "INR",
    },
  };
};
