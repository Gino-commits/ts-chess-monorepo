import { envs } from "./config/envs.js";
import express, { json } from "express";
import cookieparser from "cookie-parser";
import session from 'express-session';
import { RedisStore } from 'connect-redis';
import { createClient } from 'redis';

// Middlewares
import { corsMiddleware } from "./middlewares/cors.middleware.js";
// Routers
import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";

const app = express();

const redisClient = createClient({ url: envs.REDIS_URL });
await redisClient.connect();

app.use(json());
app.use(cookieparser());
app.disable("x-powered-by");

// Middlewares
app.use(corsMiddleware());

// express-session
app.use(
  session({
    store: new RedisStore({ client: redisClient, prefix: 'session:' }),
    secret: envs.SESSION_SECRET, // signs cookies
    name: 'sid',
    resave: false,            // don't resave if hasn't changed
    saveUninitialized: false, // don't create session before login
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: envs.NODE_ENV === 'prod',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);
// Routers
app.use("/health", healthRouter);
app.use("/auth", authRouter);

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on http://localhost:${envs.PORT}`);
});
