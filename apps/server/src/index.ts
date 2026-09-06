import { envs } from "./config/envs.js";
import express, { json } from "express";

//middlewares
import { corsMiddleware } from "./middlewares/cors.middleware.js";

const app = express();

app.use(json);
app.disable("x-powered-by");
app.use(corsMiddleware());

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on https://localhost:${envs.PORT}`);
});
