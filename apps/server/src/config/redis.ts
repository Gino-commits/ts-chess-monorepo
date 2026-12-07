import { RedisStore } from "connect-redis";
import { createClient } from "redis";
import { envs } from "./envs.js";

export const redisClient = createClient({ url: envs.REDIS_URL });

redisClient.on("error", (err) => console.error("Redis error:", err));

export async function connectRedis() {
  if (!redisClient.isOpen) await redisClient.connect();
}
