import { envs } from "./config/envs.js";
import express, { json } from "express";

// Routers
import { healthRouter } from "./routes/health.routes.js";

const app = express();

app.use(json);
app.disable("x-powered-by");

// Routers
app.use("/health", healthRouter);

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on https://localhost:${envs.PORT}`);
});
