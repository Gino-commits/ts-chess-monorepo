import { useState, useMemo } from "react";
import Board from "../components/Board";
import GameLayout from "../components/GameLayout";
import { Chess } from "chess.js";
import type { MoveInput } from "../types/game";
import { getStatus } from "../utils/gameStatus";
import styles from "./PracticePage.module.css";

export default function PracticePage() {
  const [moves, setMoves] = useState<MoveInput[]>([]);
  const [gameKey, setGameKey] = useState(0);

  const game = useMemo(() => {
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    return g;
  }, [moves]);

  const status = getStatus(game);

  function handleNewGame() {
    setMoves([]);
    setGameKey((k) => k + 1);
  }

  return (
    <GameLayout
      board={<Board key={gameKey} game={game} onMove={(m) => setMoves((prev) => [...prev, m])} />}
      sidebar={
        <button type="button" className={styles.button} onClick={handleNewGame}>
          New game
        </button>
      }
      status={status}
    />
  );
}
