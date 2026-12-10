import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Cliente de base de datos (Neon Postgres, aprovisionado desde Vercel Marketplace).
 * DATABASE_URL llega con `vercel env pull`. Para transacciones usa db.batch([...]).
 */
const url = process.env.DATABASE_URL;

export const db = drizzle({ client: neon(url ?? "postgresql://pendiente:pendiente@localhost/pendiente"), schema, casing: "snake_case" });
export const dbConfigured = Boolean(url);
export { schema };
