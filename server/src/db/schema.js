import { bigint, numeric, pgTable, text } from "drizzle-orm/pg-core";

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
