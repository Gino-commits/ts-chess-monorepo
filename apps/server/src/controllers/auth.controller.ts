import { authModel } from "../models/auth.model.js";
import { loginSchema, registerSchema } from "@chess/shared";
import type { RequestHandler } from "express";
import { getZodFlattenedErrors } from "@chess/shared";
import jwt from "jsonwebtoken";
import { envs } from "../config/envs.js";

export class authController {
  static login: RequestHandler = async (req, res) => {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: getZodFlattenedErrors(result.error) });
    }

    const { identifier, password } = result.data;

    try {
      const loginResult = await authModel.login({ identifier, password });
      switch (loginResult.status) {
        case "SUCCESS":
          const token = jwt.sign({ id: loginResult.user.id }, envs.JWT_SECRET, {
            expiresIn: envs.JWT_EXPIRATION,
          });
          return res
            .status(200)
            .cookie("access_token", token, {
              httpOnly: true,
              secure: envs.NODE_ENV === "prod",
              sameSite: "strict",
              maxAge: envs.COOKIE_MAXAGE_DAYS * 24 * 60 * 60 * 1000,
            })
            .json({ data: loginResult.user });
        case "NOT_FOUND":
        case "INCORRECT_PASSWORD":
          return res.status(401).json({ error: "Invalid username or password" });
        case "DELETED_USER":
          return res.status(403).json({ error: "Account disabled" });
        default:
          const _exhaustive: never = loginResult;
          return res.status(500).json({ error: "Internal server error" });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
