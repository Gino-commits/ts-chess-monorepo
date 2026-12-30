import { useState, useMemo } from "react";
import { Chess } from "chess.js";
import { getStatus } from "../utils/gameStatus";
import GameLayout from "../components/GameLayout";
import Board from "../components/Board";
import styles from "./PracticePage.module.css";
import { ApiError, request } from "../api/client";
import { Link, useNavigate } from "react-router-dom";
import type { Movement } from "@chess/shared";
import { useActiveGame } from "../context/ActiveGameContext";

export default function HomePage() {
  const [moves, setMoves] = useState<Movement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { activeGameId, refresh } = useActiveGame();

  const game = useMemo(() => {
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    return g;
  }, [moves]);

  const status = getStatus(game);

  refresh();

  async function handleNewGame() {
    setError(null);
    try {
      refresh();
      if (activeGameId) return;
      const { id: gameId } = await request<{ id: string }>("/games", {
        method: "POST",
        body: { color: null },
      });
      navigate(`/games/${gameId}`);
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        console.error(error);
      }
    }
  }

  console.log({ activeGameId });

  return (
    <GameLayout
      board={<Board key={0} game={game} onMove={(m) => setMoves((prev) => [...prev, m])} />}
      sidebar={
        <>
          <button type="button" className={styles.button} onClick={handleNewGame} disabled={activeGameId != null}>
            New game
          </button>
          {activeGameId && (
            <>
              <p>You are in a game already: </p> <Link to={`/games/${activeGameId}`}>Go to game</Link>
            </>
          )}
          <p className={styles.error}>{error}</p>
        </>
      }
      status={status}
    />
  );
}
