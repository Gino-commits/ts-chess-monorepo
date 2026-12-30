import { useMemo, useState } from "react";
import { Chess, type Color, type Square as SquareName } from "chess.js";
import Square from "./Square";
import styles from "./Board.module.css";
import { IconRepeat } from "@tabler/icons-react";
import type { Movement } from "@chess/shared";

const FILES = "abcdefgh";

type BoardProps = {
  game: Chess;
  onMove: (move: Movement) => void;
  playerPov?: Color;
};

export default function Board({ playerPov = "w", game, onMove }: BoardProps) {
  const [selected, setSelected] = useState<SquareName | null>(null);
  const [flipped, setFlipped] = useState(false);
  const pov: Color = flipped ? (playerPov === "w" ? "b" : "w") : playerPov;

  const lastMove = useMemo(() => {
    const history = game.history({ verbose: true });
    return history[history.length - 1];
  }, [game]);

  const legalTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(game.moves({ square: selected, verbose: true }).map((m) => m.to));
  }, [game, selected]);

  function handleSquareClick(square: SquareName, piece: { color: Color } | null) {
    if (selected && legalTargets.has(square)) {
      onMove({ from: selected, to: square, promotion: "q" });
      setSelected(null);
      return;
    }
    if (piece && piece.color === game.turn() && square !== selected) {
      setSelected(square);
    } else {
      setSelected(null);
    }
  }

  function handleRotateClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setFlipped((f) => !f);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.boardArea}>
        <div className={styles.board}>
          {(pov === "w" ? game.board().flat() : game.board().flat().reverse()).map((cell, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);

            // Índice de la casilla vista desde las blancas
            const index = pov === "w" ? i : 63 - i;
            const file = FILES[index % 8];
            const rank = 8 - Math.floor(index / 8);
            const square = `${file}${rank}` as SquareName;

            return (
              <Square
                key={square}
                isDark={(col + row) % 2 === 1}
                piece={cell}
                selected={selected === square}
                lastMove={lastMove?.from === square || lastMove?.to === square}
                legalTarget={legalTargets.has(square)}
                inCheck={cell?.type === "k" && cell.color === game.turn() && game.inCheck()}
                rankLabel={col === 0 ? String(rank) : undefined}
                fileLabel={row === 7 ? file : undefined}
                onClick={() => handleSquareClick(square, cell)}
              />
            );
          })}
        </div>
        <div className={styles.sideBar}>
          <button
            className={styles.sideBarOption}
            onClick={(e) => {
              handleRotateClick(e);
            }}
          >
            <IconRepeat size={28} />
          </button>
        </div>
      </div>
    </div>
  );
}
