import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/requireAuth.middleware.js";

export const authRouter: Router = Router();

authRouter.post("/login", authController.login);

authRouter.post("/register", authController.register);

authRouter.get("/me", requireAuth, authController.me);

authRouter.post("/logout", authController.logout);