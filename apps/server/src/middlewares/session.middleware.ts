import session from "express-session";
import { envs } from "../config/envs.js";
import { RedisStore } from "connect-redis";
import { redisClient } from "../config/redis.js";
import type { RequestHandler } from "express";

export const sessionMiddleware: RequestHandler = session({
  store: new RedisStore({ client: redisClient, prefix: "session:" }),
  secret: envs.SESSION_SECRET, // signs cookies
  name: "sid",
  resave: false, // don't resave if hasn't changed
  saveUninitialized: false, // don't create session before login
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: envs.NODE_ENV === "prod",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
});
