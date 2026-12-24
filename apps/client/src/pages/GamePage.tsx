import { useState, useMemo, useEffect } from "react";
import { Chess } from "chess.js";
import { getStatus } from "../utils/gameStatus";
import GameLayout from "../components/GameLayout";
import Board from "../components/Board";
import styles from "./PracticePage.module.css";
import { socket } from "../lib/socket";
import { useParams } from "react-router-dom";
import { type GameResult, type Movement, type PublicGame } from "@chess/shared";

type GameState = "waiting" | "in_progress" | GameResult;

type Seat = "loading" | "player" | "open" | "full" | "unavailable";

export default function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const [moves, setMoves] = useState<Movement[]>([]);
  const [color, setColor] = useState<"w" | "b">("w");
  const [error, setError] = useState<string | null>(null);
  const [seat, setSeat] = useState<Seat>("loading");
  const [state, setState] = useState<GameState | null>(null);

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
    let cancelled = false;

    function sync() {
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
        } else {
          setSeat(isFull ? "full" : "open");
        }
      });
    }

    function onGameOver(result: GameResult) {
      setState(result);
    }

    socket.on("connect", sync);
    if (socket.connected) sync();

    socket.on("game:started", sync);

    socket.on("game:over", onGameOver);

    return () => {
      cancelled = true;
      socket.off("connect", sync);
      socket.off("game:over", onGameOver);
    };
  }, [gameId]);

  function handleJoin() {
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

  function handleMove(m: Movement) {
    if (seat !== "player" || game.turn() !== color) return;
    setMoves((prev) => [...prev, m]);
  }

  function handleResign() {
    socket.emit("game:resign", (res) => {
      if (!res.ok && res.error === "INTERNAL_ERROR") setError("Something went wrong in the server");
    });
  }

  return (
    <GameLayout
      board={<Board key={0} game={game} onMove={handleMove} playerPov={color} />}
      sidebar={
        <>
          {(seat === "open" || seat === "full") && (
            <button type="button" className={styles.button} onClick={handleJoin} disabled={seat === "full"}>
              {seat === "full" ? "The game is full" : "Join"}
            </button>
          )}
          {seat === "player" && (
            <button type="button" className={styles.button} onClick={handleResign}>
              Resign
            </button>
          )}
          {error && <p>{error}</p>}
          {state && <p>{state}</p>}
        </>
      }
      status={status}
    />
  );
}
