import { LiveGameStore } from "../stores/live-game.store.js";
import { GameModel, type JoinParams } from "../models/game.model.js";
import type { LiveGame, Game } from "../types/games.js";
import { Chess } from "chess.js";
import type { EndReason, GameResult, LiveView, MoveError, Movement } from "@chess/shared";
import { toLiveView, validateMovement } from "../utils/games.js";

type MoveResponse = { status: MoveError } | { status: "SUCCESS"; game: LiveGame; san: string; outcome?: Outcome };

type Outcome = { result: GameResult; endReason: EndReason };

type GetRemainingTimesParams = Pick<LiveGame, "turn" | "whiteTimeMs" | "blackTimeMs" | "lastMoveAt">;

export class GameService {
  static join = async (params: JoinParams) => {
    const result = await GameModel.join(params);

    if (result.status === "JOINED") {
      try {
        await LiveGameStore.create({
          id: result.game.id,
          whiteId: result.game.whiteId!,
          blackId: result.game.blackId!,
          initialTimeMs: result.game.initialTimeMs,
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
      initialTimeMs: game.initialTimeMs,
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

    const { whiteTimeMs, blackTimeMs, lastMoveAt } = storedGame;

    let updated;

    let outcome: Outcome | null = null;

    if (whiteTimeMs && blackTimeMs && lastMoveAt) {
      const elapsed = Date.now() - lastMoveAt;
      const remaining = storedGame.turn === "w" ? Math.max(0, whiteTimeMs - elapsed) : Math.max(0, blackTimeMs - elapsed);
      updated = await LiveGameStore.update(gameId, {
        fen: chess.fen(),
        moves: [...storedGame.moves, move.san],
        turn: chess.turn(),
        ...(storedGame.turn === "w" ? { whiteTimeMs: remaining } : { blackTimeMs: remaining }),
      });

      if (remaining <= 0) outcome = { result: storedGame.turn === "w" ? "black" : "white", endReason: "timeout" };
    } else {
      updated = await LiveGameStore.update(gameId, {
        fen: chess.fen(),
        moves: [...storedGame.moves, move.san],
        turn: chess.turn(),
      });
    }

    outcome = outcome ?? this.getOutcome(chess);

    if (!updated) {
      console.log("Store error (game.service.move)");
      return { status: "INTERNAL_ERROR" };
    }

    if (outcome) {
      await LiveGameStore.remove(gameId);
      const result = await GameModel.save({ gameId, result: outcome.result, endReason: outcome.endReason, pgn: chess.pgn() });

      if (result.status === "NOT_UPDATED") {
        console.log("DB error (game.model.ts called on game.service.move)");
        return { status: "INTERNAL_ERROR" };
      }
      return { status: "SUCCESS", game: updated, san: move.san, outcome };
    }

    return { status: "SUCCESS", game: updated, san: move.san };
  };

  private static getOutcome(chess: Chess): Outcome | null {
    if (chess.isCheckmate()) {
      // who has the turn is who received checkmate
      return { result: chess.turn() === "w" ? "black" : "white", endReason: "checkmate" };
    }
    if (chess.isStalemate()) return { result: "draw", endReason: "stalemate" };
    if (chess.isInsufficientMaterial()) return { result: "draw", endReason: "insufficient_material" };
    if (chess.isThreefoldRepetition()) return { result: "draw", endReason: "threefold_repetition" };
    if (chess.isDrawByFiftyMoves()) return { result: "draw", endReason: "fifty_moves" };
    return null;
  }

  static getRemainingTimes = ({ turn, whiteTimeMs, blackTimeMs, lastMoveAt }: GetRemainingTimesParams) => {
    if (whiteTimeMs === undefined || blackTimeMs === undefined || lastMoveAt === undefined) return {};

    const elapsed = Date.now() - lastMoveAt;

    return turn === "w" ? { whiteTimeMs: Math.max(0, whiteTimeMs - elapsed), blackTimeMs } : { whiteTimeMs, blackTimeMs: Math.max(0, blackTimeMs - elapsed) };
  };
}
