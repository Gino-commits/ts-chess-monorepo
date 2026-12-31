import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Chess } from "chess.js";
import { getStatus } from "../utils/gameStatus";
import GameLayout from "../components/GameLayout";
import Board from "../components/Board";
import styles from "./PracticePage.module.css";
import { socket } from "../lib/socket";
import { useParams, Link, useNavigate } from "react-router-dom";
import { type EndReason, type GameResult, type MoveEvent, type Movement } from "@chess/shared";
import { sleep } from "../utils/sleep";
import { useActiveGame } from "../context/ActiveGameContext";

type GameState = "waiting" | "in_progress" | GameResult;

type Seat = "loading" | "player" | "open" | "full" | "unavailable";

export default function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const [moves, setMoves] = useState<(string | Movement)[]>([]);
  const [color, setColor] = useState<"w" | "b">("w");
  const [error, setError] = useState<string | null>(null);
  const [seat, setSeat] = useState<Seat>("loading");
  const [state, setState] = useState<GameState | null>(null);
  const [endReason, setEndReason] = useState<EndReason | null>(null);
  const { activeGameId, refresh } = useActiveGame();
  const navigate = useNavigate();
  const pendingRef = useRef(false);
  let cancelled = false;
  const movesRef = useRef(moves);

  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  const sync = useCallback(() => {
    socket.emit("game:sync", { gameId: gameId! }, (res) => {
      if (cancelled) return;

      console.log(res);
      if (!res.ok) {
        setSeat("unavailable");
        switch (res.error) {
          case "INTERNAL_ERROR":
            setError("Something went wrong in the server, wait some minutes before retry");
            return;
          case "INVALID_PAYLOAD":
          case "NOT_FOUND":
            setError("Invalid link");
            return;
          case "FULL":
            setError("The game is already full");
            return;
          default:
            setError("Something went wrong. Unknown error");
            return;
        }
      }
      const isFull = res.game.whiteId !== null && res.game.blackId !== null;
      console.log(res.color);
      setError(null);
      if (res.color) {
        setColor(res.color);
        setSeat("player");
        setState(isFull ? "in_progress" : "waiting");
        setMoves(res.moves);
      } else {
        setSeat(isFull ? "full" : "open");
      }
    });
  }, [gameId]);

  const game = useMemo(() => {
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    return g;
  }, [moves]);

  const status = getStatus(game);

  useEffect(() => {
    if (!gameId) {
      setError("Invalid link");
      return;
    }

    function onGameOver(result: GameResult, endReason: EndReason) {
      setState(result);
      setEndReason(endReason);
    }

    function onGameMove(move: MoveEvent) {
      const ply = movesRef.current.length;
      if (move.ply <= ply) return;
      if (ply != move.ply - 1) {
        return sync();
      }
      setMoves((prev) => [...prev, move.san]);
    }

    socket.on("connect", sync);
    if (socket.connected) sync();

    socket.on("game:started", sync);
    socket.on("game:over", onGameOver);
    socket.on("game:move", onGameMove);

    return () => {
      cancelled = true;
      socket.off("connect", sync);
      socket.off("game:started", sync);
      socket.off("game:over", onGameOver);
      socket.off("game:move", onGameMove);
    };
  }, [gameId]);

  function handleJoin() {
    refresh();
    if (activeGameId) return;
    if (!gameId) return;
    setError(null);
    socket.emit("game:join", { gameId }, (res) => {
      if (!res.ok) {
        switch (res.error) {
          case "ALREADY_IN_GAME":
            setError("You are already in a game, you can't join this.");
            return;
          case "INVALID_PAYLOAD":
            setError("Invalid link");
            return;
          case "NOT_FOUND":
            setError("Invalid link");
            return;
          case "NOT_AVAILABLE":
            setSeat("full");
            setError("The game is already full");
            return;
          case "INTERNAL_ERROR":
            setError("Something went wrong in the server, wait some minutes before retry");
            return;
          default:
            setError("Something went wrong. Unknown error");
            return;
        }
      }

      setColor(res.color);
      setSeat("player");
    });
  }

  const sendMove = async (move: Movement, attempt = 0) => {
    if (!gameId) {
      setError("Invalid link");
      return false;
    }
    const res = await socket.timeout(5000).emitWithAck("game:move", { gameId, movement: move });
    if (res.ok) return true;
    switch (res.error) {
      case "GAME_NOT_FOUND":
        break;
      case "INTERNAL_ERROR":
        setError("Something went wrong in the server");
        break;
      case "INVALID_MOVEMENT":
        setError("Invalid movement");
        break;
      case "NOT_YOUR_TURN":
        setError("Not your turn");
        break;
      case "NOT_PLAYER":
        setError("You have not joined this game");
        break;
      case "GAME_BUSY":
        if (attempt < 3) {
          await sleep(150 * (attempt + 1));
          return sendMove(move, attempt + 1);
        }
        break;
      default:
        setError("Something went wrong");
    }
    return false;
  };

  async function handleMove(m: Movement) {
    if (pendingRef.current || seat !== "player" || state !== "in_progress" || game.turn() !== color) return;
    if (!gameId) {
      setError("Invalid link");
      return;
    }

    pendingRef.current = true;

    setMoves((prev) => [...prev, m]);
    try {
      if (!(await sendMove(m))) sync();
    } catch (error) {
      console.error(error);
      setError("The server did not respond");
      sync();
    } finally {
      pendingRef.current = false;
    }
  }

  function handleResign() {
    socket.emit("game:resign", (res) => {
      if (!res.ok && res.error === "INTERNAL_ERROR") setError("Something went wrong in the server");
    });
  }

  function handleCancel() {
    if (!gameId) return;
    socket.emit("game:cancel", { gameId }, (res) => {
      if (!res.ok) {
        switch (res.error) {
          case "ALREADY_STARTED":
            sync();
            return;
          case "INTERNAL_ERROR":
            setError("Something went wrong in the server");
            return;
          case "INVALID_PAYLOAD":
          case "NOT_FOUND":
            setError("Invalid link");
            return;
          case "NOT_PLAYER":
            setError("You are not the owner of this game");
            return;
        }
      }

      refresh();
      navigate("/home", { replace: true });
      return;
    });
  }

  return (
    <GameLayout
      board={<Board key={0} game={game} onMove={handleMove} playerPov={color} />}
      sidebar={
        <>
          {(seat === "open" || (seat === "full" && state)) && (
            <button type="button" className={styles.button} onClick={handleJoin} disabled={seat === "full" || activeGameId != null}>
              {seat === "full" ? "The game is full" : "Join"}
            </button>
          )}
          {(seat === "open" || (seat === "full" && state)) && activeGameId && (
            <>
              <p>You are in a game already: </p> <Link to={`/games/${activeGameId}`}>Go to game</Link>
            </>
          )}
          {seat === "player" && state === "in_progress" && (
            <button type="button" className={styles.button} onClick={handleResign}>
              Resign
            </button>
          )}
          {seat === "player" && state === "waiting" && (
            <button type="button" className={styles.button} onClick={handleCancel}>
              Cancel
            </button>
          )}
          {error && <p className={styles.error}>{error}</p>}
          {state && (
            <p>
              {state} {state !== "waiting" && state !== "in_progress" && endReason && `won because of: ${endReason}`}
            </p>
          )}
        </>
      }
      status={status}
    />
  );
}
