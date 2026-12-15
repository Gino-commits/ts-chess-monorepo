import { envs } from "./config/envs.js";
import express, { json } from "express";
import cookieparser from "cookie-parser";

// Middlewares
import { corsMiddleware } from "./middlewares/cors.middleware.js";
import { sessionMiddleware } from "./middlewares/session.middleware.js";
// Routers
import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { connectRedis } from "./config/redis.js";
import { initSockets } from "./sockets/index.js";
import { gameRouter } from "./routes/game.routes.js";

const app = express();

app.use(json());
app.use(cookieparser());
app.disable("x-powered-by");

// Middlewares
app.use(corsMiddleware());
await connectRedis();
app.use(sessionMiddleware);
// Routers
app.use("/health", healthRouter);
app.use("/auth", authRouter);
app.use("/games", gameRouter);

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on http://localhost:${envs.PORT}`);
});

initSockets(server);
