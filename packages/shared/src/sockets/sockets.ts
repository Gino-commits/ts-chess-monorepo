import type { PublicGame } from "../schemas/game.schema.js";
import type { GameResult } from "../types/games.js";

type Color = "w" | "b";

export type SyncResponse = { ok: true; game: PublicGame; isPlayer: boolean; color: Color } | { ok: false; error: "INVALID_PAYLOAD" | "NOT_FOUND" | "INTERNAL_ERROR" };

export type JoinResponse =
  | { ok: true; game: PublicGame; color: Color }
  | {
      ok: false;
      error: "INVALID_PAYLOAD" | "NOT_FOUND" | "NOT_AVAILABLE" | "ALREADY_IN_GAME" | "INTERNAL_ERROR";
    };

export type ResignResponse = { ok: true } | { ok: false; error: "NOT_FOUND" | "INTERNAL_ERROR" };

export interface ClientToServerEvents {
  ping: (cb: (res: { pong: boolean; userId: string }) => void) => void;
  "game:sync": (payload: { gameId: string }, cb: (res: SyncResponse) => void) => void;
  "game:join": (payload: { gameId: string }, cb: (res: JoinResponse) => void) => void;
  "game:resign": (cb: (res: ResignResponse) => void) => void;
}
export interface ServerToClientEvents {
  "game:started": (game: PublicGame) => void;
  "game:over": (result: GameResult) => void;
}
export interface SocketData {
  userId: string;
}
