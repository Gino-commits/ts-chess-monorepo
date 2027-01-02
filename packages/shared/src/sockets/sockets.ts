import type { EndReason, PublicGame } from "../types/games.js";
import type { GameResult, Color, LiveView } from "../types/games.js";
import type { MovePayload, Movement } from "../schemas/game.schema.js";

export type SyncResponse = { ok: true; game: PublicGame; moves: string[]; color: Color | null } | { ok: false; error: "INVALID_PAYLOAD" | "NOT_FOUND" | "INTERNAL_ERROR" | "FULL" | "NOT_JOINABLE" };

export type JoinResponse =
  | { ok: true; game: PublicGame; color: Color }
  | {
      ok: false;
      error: "INVALID_PAYLOAD" | "NOT_FOUND" | "NOT_AVAILABLE" | "ALREADY_IN_GAME" | "INTERNAL_ERROR";
    };

export type ResignResponse = { ok: true } | { ok: false; error: "NOT_FOUND" | "INTERNAL_ERROR" };

export type MoveError = "INVALID_PAYLOAD" | "GAME_NOT_FOUND" | "NOT_PLAYER" | "NOT_YOUR_TURN" | "INVALID_MOVEMENT" | "INTERNAL_ERROR" | "GAME_BUSY" | "TIME_EXPIRED";

export type MoveResponse = { ok: true } | { ok: false; error: MoveError };

export type CancelResponse = { ok: true } | { ok: false; error: "INVALID_PAYLOAD" | "NOT_FOUND" | "NOT_PLAYER" | "INTERNAL_ERROR" | "ALREADY_STARTED" };

export type MoveEvent = {
  movement: Movement;
  san: string;
  fen: string;
  turn: Color;
  ply: number;
};

export interface ClientToServerEvents {
  ping: (cb: (res: { pong: boolean; userId: string }) => void) => void;
  "game:sync": (payload: { gameId: string }, cb: (res: SyncResponse) => void) => void;
  "game:join": (payload: { gameId: string }, cb: (res: JoinResponse) => void) => void;
  "game:resign": (cb: (res: ResignResponse) => void) => void;
  "game:move": (payload: MovePayload, cb: (res: MoveResponse) => void) => void;
  "game:cancel": (payload: { gameId: string }, cb: (res: CancelResponse) => void) => void;
}
export interface ServerToClientEvents {
  "game:started": (game: PublicGame) => void;
  "game:over": (result: GameResult, reason: EndReason) => void;
  "game:move": (move: MoveEvent) => void;
}
export interface SocketData {
  userId: string;
}
