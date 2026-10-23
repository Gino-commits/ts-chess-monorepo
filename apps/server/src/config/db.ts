import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { envs } from "./envs.js";

const poolConnection = mysql.createPool({
  host: envs.DB_HOST,
  port: envs.DB_PORT,
  user: envs.DB_USER,
  password: envs.DB_PASSWORD,
  database: envs.DB_NAME,
});

(poolConnection as any).config ??= (poolConnection as any).pool.config;

export const db = drizzle({ client: poolConnection });
