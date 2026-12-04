import type { Piece } from "chess.js";
import { type PieceSymbol } from "chess.js";
import styles from "./Square.module.css";

const GLYPHS: Record<PieceSymbol, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

type SquareProps = {
  isDark: boolean;
  piece: Pick<Piece, "type" | "color"> | null;
  selected: boolean;
  lastMove: boolean;
  legalTarget: boolean;
  inCheck: boolean;
  rankLabel?: string; // row
  fileLabel?: string; // column
  onClick: () => void;
};

export default function Square({ isDark, piece, selected, lastMove, legalTarget, inCheck, rankLabel, fileLabel, onClick }: SquareProps) {
  const className = [styles.square, isDark ? styles.dark : styles.light, lastMove && styles.lastMove, selected && styles.selected, inCheck && styles.check, legalTarget && piece && styles.capturable].filter(Boolean).join(" ");

  return (
    <button type="button" className={className} onClick={onClick}>
      {rankLabel && <span className={styles.rank}>{rankLabel}</span>}
      {fileLabel && <span className={styles.file}>{fileLabel}</span>}

      {piece && (
        <span className={piece.color === "w" ? styles.white : styles.black}>
          {GLYPHS[piece.type]}
          {"\uFE0E"}
        </span>
      )}

      {legalTarget && !piece && <span className={styles.dot} />}
    </button>
  );
}
