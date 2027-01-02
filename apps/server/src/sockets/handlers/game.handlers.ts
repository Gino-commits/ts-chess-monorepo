import type { AppServer, AppSocket } from "../types.js";
import { GameModel } from "../../models/game.model.js";
import { gameIdSchema, movePayloadSchema } from "@chess/shared";
import { toPublicGame } from "../../utils/games.js";
import { GameService } from "../../services/game.service.js";
import { LiveGameStore } from "../../stores/live-game.store.js";

type Color = "w" | "b";

export function registerGameHandlers(io: AppServer, socket: AppSocket) {
  socket.on("game:sync", async (payload, cb) => {
    if (typeof cb !== "function") return;

    const parsed = gameIdSchema.safeParse(payload);
    if (!parsed.success) return cb({ ok: false, error: "INVALID_PAYLOAD" });
    try {
      const { gameId } = parsed.data;
      const game = await GameModel.findById(gameId);
      if (!game) return cb({ ok: false, error: "NOT_FOUND" });

      const userId = socket.data.userId;
      const color: Color | null = game.whiteId === userId ? "w" : game.blackId === userId ? "b" : null;

      const live = await GameService.loadLiveGame(gameId);

      if (!live) return cb({ ok: false, error: "INTERNAL_ERROR" });

      if (color) {
        await socket.join(`game:${gameId}`);
        const remainingTimes = game.status === "in_progress" ? GameService.getRemainingTimes(live) : {};
        return cb({ ok: true, game: { ...toPublicGame(game), ...remainingTimes }, moves: live.moves, color });
      }

      const full = !!(game.whiteId && game.blackId);

      if (full) {
        return cb({ ok: false, error: "FULL" });
      }

      return cb({ ok: true, game: toPublicGame(game), moves: live.moves, color: null });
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
      const result = await GameService.join({ gameId, playerId: socket.data.userId });

      if (result.status !== "JOINED" && result.status !== "ALREADY_PLAYER") {
        return cb({ ok: false, error: result.status });
      }

      const live = await GameService.loadLiveGame(gameId);

      if (!live) return cb({ ok: false, error: "INTERNAL_ERROR" });

      const remainingTimes = GameService.getRemainingTimes(live);

      await socket.join(`game:${gameId}`);
      let color: Color;

      if (result.game.whiteId === socket.data.userId) color = "w";
      else color = "b";

      if (result.status === "JOINED") io.to(`game:${gameId}`).emit("game:started", { ...toPublicGame(result.game), ...remainingTimes });

      cb({ ok: true, game: { ...toPublicGame(result.game), ...remainingTimes }, color });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });

  socket.on("game:resign", async (cb) => {
    if (typeof cb !== "function") return;
    try {
      const result = await GameModel.resign({ playerId: socket.data.userId });
      if (result.status !== "SUCCESS") return cb({ ok: false, error: result.status });
      LiveGameStore.remove(result.id);
      io.to(`game:${result.id}`).emit("game:over", result.color === "w" ? "black" : "white", "resignation");
      return cb({ ok: true });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });

  socket.on("game:move", async (payload, cb) => {
    const parsed = movePayloadSchema.safeParse(payload);
    if (!parsed.success) return cb({ ok: false, error: "INVALID_PAYLOAD" });

    const { gameId, movement } = parsed.data;
    const userId = socket.data.userId;

    try {
      const storeResult = await LiveGameStore.withLock(gameId, () => GameService.move({ userId, gameId, movement }));

      if (storeResult.locked) return cb({ ok: false, error: "GAME_BUSY" });

      const result = storeResult.value;

      if (result.status !== "SUCCESS") return cb({ ok: false, error: result.status });

      const { game, outcome } = result;

      const { from, to, promotion } = movement;

      io.to(`game:${gameId}`).emit("game:move", { fen: game.fen, movement: { from, to, ...(promotion && { promotion }) }, turn: game.turn, san: result.san, ply: game.moves.length });

      if (outcome) {
        const { result, endReason } = outcome;
        io.to(`game:${gameId}`).emit("game:over", result, endReason);
        if (outcome.endReason === "timeout") return cb({ ok: false, error: "TIME_EXPIRED" });
      }

      return cb({ ok: true });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });

  socket.on("game:cancel", async (payload, cb) => {
    if (typeof cb !== "function") return;

    const parsed = gameIdSchema.safeParse(payload);
    if (!parsed.success) return cb({ ok: false, error: "INVALID_PAYLOAD" });
    const { gameId } = parsed.data;
    try {
      const result = await GameModel.cancel({ gameId, userId: socket.data.userId });
      if (!(result.status == "SUCCESS")) return cb({ ok: false, error: result.status });

      io.in(`game:${gameId}`).socketsLeave(`game:${gameId}`);

      return cb({ ok: true });
    } catch (error) {
      console.error(error);
      cb({ ok: false, error: "INTERNAL_ERROR" });
    }
  });
}
