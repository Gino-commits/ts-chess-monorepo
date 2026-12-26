import { LiveGameStore } from "../stores/live-game.store.js";
import { GameModel, type JoinParams } from "../models/game.model.js";
import type { LiveGame, Game } from "../types/games.js";
import { Chess } from "chess.js";
import type { LiveView, MoveError, Movement } from "@chess/shared";
import { toLiveView, validateMovement } from "../utils/games.js";

type MoveResponse = { status: MoveError } | { status: "SUCCESS"; game: LiveGame; san: string };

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

  static getMoves = async (game: Game): Promise<string[]> => {
    if (game.status === "completed") {
      const chess = new Chess();
      if (game.pgn) chess.loadPgn(game.pgn);
      return chess.history();
    }

    const live = await LiveGameStore.get(game.id);
    return live?.moves ?? [];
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

  static move = async ({ userId, gameId, movement }: { userId: string; gameId: string; movement: Movement }): Promise<MoveResponse> => {
    const storedGame = await LiveGameStore.get(gameId);

    if (!storedGame) return { status: "GAME_NOT_FOUND" };
    const turnId = storedGame.turn === "w" ? storedGame.whiteId : storedGame.blackId;

    if (storedGame.blackId != userId && storedGame.whiteId != userId) return { status: "NOT_PLAYER" };
    if (turnId != userId) return { status: "NOT_YOUR_TURN" };

    const validMovement = validateMovement(storedGame.fen, movement);

    if (!validMovement) return { status: "INVALID_MOVEMENT" };

    const chess = new Chess(storedGame.fen);

    const move = chess.move(movement);

    const updated = await LiveGameStore.update(gameId, {
      fen: chess.fen(),
      moves: [...storedGame.moves, move.san],
      turn: chess.turn(),
    });

    if (!updated) return { status: "INTERNAL_ERROR" };

    return { status: "SUCCESS", game: updated, san: move.san };
  };
}
