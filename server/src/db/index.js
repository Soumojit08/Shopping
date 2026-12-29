import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import pg from "pg";
import * as schema from "./schema.js";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL in server/.env");
}

export const pool = new Pool({
  connectionString: databaseUrl,
  ssl: false,
});

export const db = drizzle(pool, { schema });

export const checkDbConnection = async () => {
  await db.execute(sql`select 1`);
  return true;
};
