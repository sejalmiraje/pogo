import Link from "next/link";
import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  return <Link href={`/games/${game.slug}`} className="game-card" style={{"--game-color":game.color} as React.CSSProperties}>
    <div className="game-card-art"><span>{game.symbol}</span><small>{game.tag}</small></div>
    <div className="game-card-copy"><div><h3>{game.name}</h3><p>{game.description}</p></div><span className="card-arrow">↗</span></div>
  </Link>;
}
