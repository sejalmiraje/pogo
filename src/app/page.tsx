import Link from "next/link";
import { games } from "@/lib/games";
import { GameCard } from "@/components/GameCard";

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="wordmark" href="/">pogo<span>✿</span></Link>
        <nav><Link href="/games">Explore</Link><Link href="/play">Play with friends</Link><Link href="/leaderboard">Leaderboard</Link></nav>
        <Link className="profile-pill" href="/profile/guest">Guest profile ↗</Link>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A LITTLE WORLD OF BIG FUN</p>
          <h1>Your happy place<br/><em>to play.</em></h1>
          <p className="hero-description">Roll the dice, make your move, and invite your favorite people. There’s always another little adventure waiting.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/games">Explore games <span>→</span></Link>
            <Link className="button button-soft" href="/play">Play with friends</Link>
          </div>
          <div className="hero-note"><span className="sparkle">✦</span> Made for game nights, giggles and friendly competition.</div>
        </div>
        <div className="hero-art" aria-label="Illustrated whimsical game world">
          <div className="sun"></div><div className="cloud cloud-one"></div><div className="cloud cloud-two"></div>
          <div className="island island-back"></div><div className="island island-front"></div>
          <div className="castle">♜</div><div className="floating-star star-one">✦</div><div className="floating-star star-two">✧</div>
          <div className="art-label">THE PLAYGROUND</div>
        </div>
      </section>

      <section className="section-heading">
        <div><p className="eyebrow">PICK YOUR ADVENTURE</p><h2>Find your kind of fun</h2></div>
        <Link className="text-link" href="/games">See all games →</Link>
      </section>
      <section className="game-grid">
        {games.slice(0, 4).map((game) => <GameCard key={game.slug} game={game} />)}
      </section>
      <section className="friend-banner">
        <div><p className="eyebrow">BETTER TOGETHER</p><h2>Good games. Great company.</h2><p>Create a room, share the invite and let the friendly rivalry begin.</p></div>
        <Link className="button button-dark" href="/play">Visit the game lobby →</Link>
        <span className="banner-flower">✿</span>
      </section>
      <footer><Link className="wordmark footer-mark" href="/">pogo<span>✿</span></Link><p>A little world of big fun.</p><span>© {new Date().getFullYear()} POGO</span></footer>
    </main>
  );
}
