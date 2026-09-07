import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  PORT: z.coerce.number(),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string(),
  ACCEPTED_ORIGINS: z
    .string()
    .transform((val) => val.split(",").map((o) => o.trim()))
    .refine((origins) => origins.every((o) => o.length > 0), {
      message: "ACCEPTED_ORIGINS must not contain empty values",
    }),
});

export const envs = envSchema.parse(process.env);
