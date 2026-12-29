import Link from "next/link";
import { games } from "@/lib/games";
import { GameCard } from "@/components/GameCard";

export default function GamesPage() {
  return <main className="site-shell">
    <header className="topbar"><Link className="wordmark" href="/">pogo<span>✿</span></Link><nav><Link href="/games">Explore</Link><Link href="/play">Play with friends</Link><Link href="/leaderboard">Leaderboard</Link></nav><Link className="profile-pill" href="/profile/guest">Guest profile ↗</Link></header>
    <section className="page-intro"><p className="eyebrow">THE GAME COLLECTION</p><h1>Choose your <em>adventure.</em></h1><p>From thoughtful moves to lucky rolls, find the game that fits your mood.</p></section>
    <section className="game-grid all-games">{games.map(game => <GameCard key={game.slug} game={game}/>)}</section>
  </main>;
}
