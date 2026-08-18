import { defineConfig } from "drizzle-kit";
import { envs } from "./src/config/envs.js";

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema/*",
  dbCredentials: {
    host: envs.DB_HOST,
    user: envs.DB_USER,
    password: envs.DB_PASSWORD,
    database: envs.DB_NAME,
  },
});
