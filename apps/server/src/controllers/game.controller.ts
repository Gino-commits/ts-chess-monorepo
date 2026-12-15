import { type RequestHandler } from "express";
import { createGameSchema } from "@chess/shared";
import { getZodFlattenedErrors } from "@chess/shared";
import { GameModel } from "../models/game.model.js";

export class GameController {
  static create: RequestHandler = async (req, res) => {
    const parsed = createGameSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: getZodFlattenedErrors(parsed.error) });
    }

    try {
      const result = await GameModel.create({ playerId: res.locals.userId, color: parsed.data.color });

      switch (result.status) {
        case "CREATED":
          return res.status(201).json({ message: "Game created", id: result.gameId });
        case "ALREADY_IN_GAME":
          return res.status(409).json({ message: "You are in a game already" });
        case "INSERTION_ERROR":
          return res.status(500).json({ message: "Internal server error" });
        default: {
          const _exhaustive: never = result;
          void _exhaustive;
          return res.status(500).json({ error: "Error interno del servidor" });
        }
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
