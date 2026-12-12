import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.middleware.js";

export const gameRouter: Router = Router();

gameRouter.use(requireAuth);

gameRouter.post("/");
