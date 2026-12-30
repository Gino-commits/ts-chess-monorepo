import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.middleware.js";
import { GameController } from "../controllers/game.controller.js";

export const gameRouter: Router = Router();

gameRouter.use(requireAuth);

gameRouter.post("/", GameController.create);

gameRouter.get("/active", GameController.getMyActiveGame);
