import { envs } from "./config/envs.js";
import express, { json } from "express";

const app = express();

app.use(json);

const server = app.listen(envs.PORT, () => {
  console.log(`Server listening on https://localhost:${envs.PORT}`);
});
