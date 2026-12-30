import {
  bigint,
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ---------- Existing Supabase Tables (DO NOT ALTER) ----------

export const products = pgTable("products", {
  sl: bigint("sl", { mode: "number" }).primaryKey(),
  pId: bigint("p_id", { mode: "number" }),
  name: text("name"),
  price: bigint("price", { mode: "number" }),
  colour: text("colour"),
  brand: text("brand"),
  img: text("img"),
  ratingCount: text("ratingCount"),
  avgRating: text("avg_rating"),
  description: text("description"),
  pAttributes: text("p_attributes"),
});

export const womenProducts = pgTable("women-products", {
  pId: bigint("p_id", { mode: "number" }).primaryKey(),
  name: text("name"),
  products: text("products"),
  price: numeric("price"),
  colour: text("colour"),
  brand: text("brand"),
  img: text("img"),
  ratingCount: text("ratingCount"),
  avgRating: text("avg_rating"),
  description: text("description"),
  pAttributes: text("p_attributes"),
});

// ---------- Enums ----------

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);

// ---------- Users & Addresses ----------

export const users = pgTable("users", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").default("user").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const addresses = pgTable(
  "addresses",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: text("label"),
    recipientName: text("recipient_name").notNull(),
    phone: text("phone").notNull(),
    line1: text("line_1").notNull(),
    line2: text("line_2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    country: text("country").default("India").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("addresses_user_id_idx").on(table.userId)],
);

// ---------- Cart ----------

export const carts = pgTable("carts", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    cartId: bigint("cart_id", { mode: "number" })
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number" })
      .notNull()
      .references(() => womenProducts.pId, { onDelete: "cascade" }),
    size: text("size").default("M").notNull(),
    colour: text("colour"),
    quantity: integer("quantity").default(1).notNull(),
    unitPrice: numeric("unit_price").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("cart_items_cart_product_size_idx").on(
      table.cartId,
      table.productId,
      table.size,
    ),
    index("cart_items_product_id_idx").on(table.productId),
    check("cart_items_quantity_positive", sql`${table.quantity} > 0`),
    check("cart_items_unit_price_non_negative", sql`${table.unitPrice} >= 0`),
  ],
);

// ---------- Wishlist ----------

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number" })
      .notNull()
      .references(() => womenProducts.pId, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("wishlist_items_user_product_idx").on(
      table.userId,
      table.productId,
    ),
    index("wishlist_items_product_id_idx").on(table.productId),
  ],
);

// ---------- Orders ----------

export const orders = pgTable(
  "orders",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    addressId: bigint("address_id", { mode: "number" }).references(
      () => addresses.id,
      { onDelete: "set null" },
    ),
    shippingAddressSnapshot: jsonb("shipping_address_snapshot").notNull(),
    status: orderStatusEnum("status").default("pending").notNull(),
    paymentStatus: paymentStatusEnum("payment_status")
      .default("pending")
      .notNull(),
    paymentMethod: text("payment_method"),
    paymentReference: text("payment_reference"),
    subtotal: numeric("subtotal").notNull(),
    shippingFee: numeric("shipping_fee").default("0").notNull(),
    discountAmount: numeric("discount_amount").default("0").notNull(),
    totalAmount: numeric("total_amount").notNull(),
    currency: text("currency").default("INR").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("orders_user_created_idx").on(table.userId, table.createdAt),
    index("orders_status_idx").on(table.status),
    check("orders_subtotal_non_negative", sql`${table.subtotal} >= 0`),
    check("orders_shipping_fee_non_negative", sql`${table.shippingFee} >= 0`),
    check(
      "orders_discount_amount_non_negative",
      sql`${table.discountAmount} >= 0`,
    ),
    check("orders_total_amount_non_negative", sql`${table.totalAmount} >= 0`),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    orderId: bigint("order_id", { mode: "number" })
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number" }).references(
      () => womenProducts.pId,
      { onDelete: "set null" },
    ),
    productName: text("product_name").notNull(),
    productBrand: text("product_brand"),
    productImg: text("product_img"),
    size: text("size").notNull(),
    colour: text("colour"),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price").notNull(),
    lineTotal: numeric("line_total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("order_items_order_id_idx").on(table.orderId),
    index("order_items_product_id_idx").on(table.productId),
    check("order_items_quantity_positive", sql`${table.quantity} > 0`),
    check("order_items_unit_price_non_negative", sql`${table.unitPrice} >= 0`),
    check("order_items_line_total_non_negative", sql`${table.lineTotal} >= 0`),
  ],
);

// ---------- Reviews & Newsletter ----------

export const reviews = pgTable(
  "reviews",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number" })
      .notNull()
      .references(() => womenProducts.pId, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    title: text("title"),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("reviews_user_product_idx").on(table.userId, table.productId),
    index("reviews_product_id_idx").on(table.productId),
    check(
      "reviews_rating_range",
      sql`${table.rating} >= 1 AND ${table.rating} <= 5`,
    ),
  ],
);

export const subscribers = pgTable("subscribers", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ---------- Store Settings ----------

export const storeSettings = pgTable("store_settings", {
  id: integer("id").primaryKey(),
  announcementText: text("announcement_text")
    .default("Complimentary express shipping over ₹2,000 · AW 26")
    .notNull(),
  announcementEnabled: boolean("announcement_enabled").default(true).notNull(),
  freeShippingThreshold: numeric("free_shipping_threshold")
    .default("2000")
    .notNull(),
  flatShippingFee: numeric("flat_shipping_fee").default("99").notNull(),
  supportEmail: text("support_email").default("support@spitty.in").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
