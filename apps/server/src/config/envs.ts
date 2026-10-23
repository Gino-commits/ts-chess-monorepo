import { config } from "dotenv";
import { z } from "zod";
import type { StringValue } from "ms";

config();

const envSchema = z.object({
  PORT: z.coerce.number(),
  NODE_ENV: z.enum(["prod", "dev"]),
  SALT_ROUNDS: z.coerce.number(),
  SESSION_SECRET: z.string(),
  JWT_SECRET: z.string(),
  JWT_EXPIRATION: z
    .string()
    .regex(/^\d+\s?(s|m|h|d|w|y)$/, "Invalid JWT_EXPIRATION format.")
    .transform((v) => v as StringValue),
  COOKIE_MAXAGE_DAYS: z.coerce.number(),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string(),
  REDIS_URL: z.string(),
  ACCEPTED_ORIGINS: z
    .string()
    .transform((val) => val.split(",").map((o) => o.trim()))
    .refine((origins) => origins.every((o) => o.length > 0), {
      message: "ACCEPTED_ORIGINS must not contain empty values",
    }),
});

export const envs = envSchema.parse(process.env);
