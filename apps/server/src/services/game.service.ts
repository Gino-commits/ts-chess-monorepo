import { LiveGameStore } from "../stores/live-game.store.js";
import { GameModel, type JoinParams } from "../models/game.model.js";
import type { LiveGame, Game } from "../types/games.js";
import { Chess } from "chess.js";
import type { LiveView } from "@chess/shared";
import { toLiveView } from "../utils/games.js";

export class GameService {
  static join = async (params: JoinParams) => {
    const result = await GameModel.join(params);

    if (result.status === "JOINED") {
      try {
        await LiveGameStore.create({
          id: result.game.id,
          whiteId: result.game.whiteId!,
          blackId: result.game.blackId!,
          //initialTimeMs: result.game.initialTimeMs,
          //startedAt: result.game.startedAt.getTime(),
        });
      } catch (error) {
        console.error(error);
      }
    }

    return result;
  };

  static loadLiveGame = async (gameId: string): Promise<LiveGame | null> => {
    const live = await LiveGameStore.get(gameId);
    if (live) return live;

    const game = await GameModel.findById(gameId);
    if (!game || game.status !== "in_progress") return null;

    // Rebuild game in case Redis fails
    await LiveGameStore.create({
      id: gameId,
      whiteId: game.whiteId!,
      blackId: game.blackId!,
      // initialTimeMs: game.initialTimeMs,
      // startedAt: game.startedAt.getTime(),
    });
    return LiveGameStore.get(gameId);
  };

  static getLiveView = async (game: Game): Promise<LiveView | null> => {
    if (game.status === "in_progress") {
      const live = await GameService.loadLiveGame(game.id);
      return live && toLiveView(live);
    }

    if (game.status === "completed" && game.pgn) {
      const chess = new Chess();
      chess.loadPgn(game.pgn);
      return { fen: chess.fen(), moves: chess.history(), turn: chess.turn() };
    }

    return null; // waiting: there is no board yet
  };
}
