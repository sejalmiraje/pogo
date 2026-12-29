import Link from "next/link";
import { notFound } from "next/navigation";
import { games } from "@/lib/games";

export const dynamicParams = false;

export function generateStaticParams() {
  return games
   .filter(
  (game) => game.slug !== "chess" && game.slug !== "ludo"
)
    .map((game) => ({ slug: game.slug }));
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = games.find(item => item.slug === slug);
  if (!game) notFound();
  return <main className="site-shell">
    <header className="topbar"><Link className="wordmark" href="/">pogo<span>✿</span></Link><nav><Link href="/games">Explore</Link><Link href="/play">Play with friends</Link></nav><Link className="profile-pill" href="/profile/guest">Guest profile ↗</Link></header>
    <section className="game-detail" style={{"--game-color": game.color} as React.CSSProperties}>
      <Link className="text-link" href="/games">← All games</Link>
      <div className="game-detail-icon">{game.symbol}</div>
      <p className="eyebrow">{game.category}</p><h1>{game.name}</h1><p>{game.description}</p>
      <div className="mode-grid"><div className="mode-card"><span>♟</span><h3>Play solo</h3><p>Practice at your own pace.</p><button disabled>Coming in the game-engine phase</button></div><div className="mode-card"><span>♧</span><h3>Play together</h3><p>Gather friends around the board.</p><button disabled>Coming in the multiplayer phase</button></div></div>
      <p className="notice">This is the first implementation scaffold. Game rules and playable sessions will be added one engine at a time.</p>
    </section>
  </main>;
}
