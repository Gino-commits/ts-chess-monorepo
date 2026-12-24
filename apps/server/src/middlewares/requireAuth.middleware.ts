import type { RequestHandler } from "express";
import type { AuthHandler } from "../types/auth.js";

export const requireAuth: AuthHandler = (req, res, next) => {
  const { userId } = req.session;

  if (!userId) {
    return res.status(401).json({ error: "Unathorized" });
  }
  res.locals.userId = userId;
  next();
};
