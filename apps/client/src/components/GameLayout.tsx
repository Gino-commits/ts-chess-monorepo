import type { ReactNode } from "react";
import styles from "./GameLayout.module.css";

type GameLayoutProps = {
  board: ReactNode;
  sidebar: ReactNode;
  status: string;
};

export default function GameLayout({ board, sidebar, status }: GameLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.boardArea}>{board}</div>
      <aside className={styles.sidebar}>
        <p className={styles.status}>{status}</p>
        {sidebar}
      </aside>
    </div>
  );
}
