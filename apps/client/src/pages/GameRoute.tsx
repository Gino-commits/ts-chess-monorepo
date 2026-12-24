import { useParams } from "react-router-dom";
import GamePage from "./GamePage";

export default function GameRoute() {
  const { gameId } = useParams<{ gameId: string }>();
  return <GamePage key={gameId} />;
}
