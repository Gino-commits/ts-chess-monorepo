import type { AppServer, AppSocket } from "../types.js";
import { GameModel } from "../../models/game.model.js";
import { gameIdSchema } from "@chess/shared";
import { toPublicGame } from "../../utils/games.js";

export function registerGameHandlers(io: AppServer, socket: AppSocket) {
  socket.on("game:sync", async (payload, cb) => {
    if (typeof cb !== "function") return;

    const parsed = gameIdSchema.safeParse(payload);
    if (!parsed.success) return cb({ ok: false, error: "INVALID_PAYLOAD" });
    try {
      let game = await GameModel.findById(parsed.data.gameId);
      if (!game) return cb({ ok: false, error: "NOT_FOUND" });

      const userId = socket.data.userId;
      const isPlayer = game.whiteId === userId || game.blackId === userId;

      if (isPlayer) {
        await socket.join(parsed.data.gameId);
      }
      cb({ ok: true, game: toPublicGame(game), isPlayer });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });

  socket.on("game:join", async (payload, cb) => {
    if (typeof cb !== "function") return;

    const parsed = gameIdSchema.safeParse(payload);
    if (!parsed.success) return cb({ ok: false, error: "INVALID_PAYLOAD" });
    const { gameId } = parsed.data;

    try {
      const result = await GameModel.join({ gameId, playerId: socket.data.userId });

      if (result.status !== "JOINED" && result.status !== "ALREADY_PLAYER") {
        return cb({ ok: false, error: result.status });
      }

      await socket.join(gameId);

      if (result.status === "JOINED") io.to(gameId).emit("game:started", toPublicGame(result.game));

      cb({ ok: true, game: toPublicGame(result.game) });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });
}
