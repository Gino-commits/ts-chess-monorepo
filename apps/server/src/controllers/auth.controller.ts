import { authModel } from "../models/auth.model.js";
import { loginSchema, registerSchema } from "@chess/shared";
import type { RequestHandler, Request } from "express";
import { getZodFlattenedErrors } from "@chess/shared";

function startSession(req: Request, userId: string) {
  return new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = userId;
      req.session.save((err) => (err ? reject(err) : resolve()));
    });
  });
}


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
          await startSession(req, loginResult.user.id);
          return res.status(201).json({ username: loginResult.user.name });
        case "NOT_FOUND":
        case "INCORRECT_PASSWORD":
          return res.status(401).json({ error: "Invalid username or password" });
        case "DELETED_USER":
          return res.status(403).json({ error: "Account disabled" });
        default: {
          const _exhaustive: never = loginResult;
          void _exhaustive;
          return res.status(500).json({ error: "Internal server error" });
        }
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };

  static register : RequestHandler = async(req, res)=>{
    const result = registerSchema.safeParse(req.body);

    if(!result.success) {
      return res.status(400).json({ error: getZodFlattenedErrors(result.error) })
    }

    const data = result.data;

    try{
      const registerResult = await authModel.register(data);
      switch (registerResult.status) {
        case "SUCCESS":
          await startSession(req, registerResult.id);
          return res.status(201).json({ username: data.username });
        case "EMAIL_COLLISION":
          return res.status(409).json({ error: "The email address has already been registered" })
        case "USERNAME_COLLISION":
          return res.status(409).json({ error: "The username is already taken" });
        case "SERVER_ERROR":
          return res.status(500).json({ error: "Internal server error" });
        default:
          return res.status(500).json({ error: "Internal server error" });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static logout : RequestHandler = async(req, res, next)=>{
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("sid");
      res.status(204).end();
    });
  }

  static me : RequestHandler = async(req, res, next)=>{
    if(!req.session.userId) return res.status(401).json({ error: "Unathorized" });
    try {
      const result = await authModel.getUser({ id: req.session.userId });
      switch (result.status) {
        case "SUCCESS":
          return res.status(200).json(result.user);
        case "NOT_FOUND":
          req.session.destroy((err) => {
            if (err) return next(err);
            res.clearCookie("sid");
            res.status(401).json({ error: "Account has been deleted" }).end();
          });
          return;
        default: {
          return res.status(500).json({ error: "Internal server error" });
        }
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }

  }
}
