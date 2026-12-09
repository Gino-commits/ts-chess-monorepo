import { useMemo, useState, useEffect } from "react";
import { Chess, type Color, type Square as SquareName } from "chess.js";
import Square from "./Square";
import styles from "./Board.module.css";
import { IconRepeat } from "@tabler/icons-react";
import type { MoveInput } from "../types/game";
import { socket } from "../lib/socket";

const FILES = "abcdefgh";

type BoardProps = {
  game: Chess;
  onMove: (move: MoveInput) => void;
  playerPov?: Color;
};

export default function Board({ playerPov = "w", game, onMove }: BoardProps) {
  // Connection test
  useEffect(() => {
    const sendPing = () => {
      socket.emit("ping", (res: { pong: boolean; userId: string }) => {
        console.log("pong", res);
      });
    };

    if (socket.connected) sendPing();
    socket.on("connect", sendPing);

    return () => {
      socket.off("connect", sendPing);
    };
  }, []);

  const [selected, setSelected] = useState<SquareName | null>(null);
  const [pov, setPov] = useState<Color>(playerPov);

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
    if (pov == "w") setPov("b");
    else setPov("w");
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.boardArea}>
        <div className={styles.board}>
          {pov == "w" &&
            game
              .board()
              .flat()
              .map((cell, i) => {
                const file = i % 8;
                const rank = Math.floor(i / 8);
                const square = `${FILES[file]}${8 - rank}` as SquareName;

                return (
                  <Square
                    key={square}
                    isDark={(file + rank) % 2 === 1}
                    piece={cell}
                    selected={selected === square}
                    lastMove={lastMove?.from === square || lastMove?.to === square}
                    legalTarget={legalTargets.has(square)}
                    inCheck={cell?.type === "k" && cell.color === game.turn() && game.inCheck()}
                    rankLabel={file === 0 ? String(8 - rank) : undefined}
                    fileLabel={rank === 7 ? FILES[file] : undefined}
                    onClick={() => handleSquareClick(square, cell)}
                  />
                );
              })}
          {pov == "b" &&
            game
              .board()
              .toReversed()
              .flat()
              .map((cell, i) => {
                const file = i % 8;
                const rank = Math.floor(i / 8);
                const square = `${FILES[file]}${rank + 1}` as SquareName;

                return (
                  <Square
                    key={square}
                    isDark={(file + rank) % 2 === 1}
                    piece={cell}
                    selected={selected === square}
                    lastMove={lastMove?.from === square || lastMove?.to === square}
                    legalTarget={legalTargets.has(square)}
                    inCheck={cell?.type === "k" && cell.color === game.turn() && game.inCheck()}
                    rankLabel={file === 0 ? String(rank + 1) : undefined}
                    fileLabel={rank === 7 ? FILES[7 - file] : undefined}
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
