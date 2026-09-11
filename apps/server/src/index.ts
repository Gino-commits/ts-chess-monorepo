import { envs } from "./config/envs.js";
import express, { json } from "express";
import cookieparser from "cookie-parser";

// Middlewares
import { corsMiddleware } from "./middlewares/cors.middleware.js";
// Routers
import { healthRouter } from "./routes/health.routes.js";

const app = express();

app.use(json());
app.use(cookieparser());
app.disable("x-powered-by");

// Middlewares
app.use(corsMiddleware());
// Routers
app.use("/health", healthRouter);

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on http://localhost:${envs.PORT}`);
});
