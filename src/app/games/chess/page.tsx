
import Link from "next/link";

const difficulties = [
  {
    name: "Easy",
    description: "A relaxed opponent for learning chess.",
    level: "Beginner",
    href: "/games/chess/play?mode=solo&difficulty=easy",
    color: "#DDF2E5",
  },
  {
    name: "Medium",
    description: "A more thoughtful opponent that plans ahead.",
    level: "Intermediate",
    href: "/games/chess/play?mode=solo&difficulty=medium",
    color: "#E7E3FF",
  },
  {
    name: "Hard",
    description: "A stronger challenge with deeper move search.",
    level: "Advanced",
    href: "/games/chess/play?mode=solo&difficulty=hard",
    color: "#F8E8F2",
  },
];

export default function ChessPage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="wordmark" href="/">
          pogo<span>✿</span>
        </Link>

        <nav>
          <Link href="/games">Explore</Link>
          <Link href="/play">Play with friends</Link>
        </nav>

        <Link className="profile-pill" href="/profile/guest">
          Guest profile ↗
        </Link>
      </header>

      <section className="game-detail">
        <Link className="text-link" href="/games">
          ← All games
        </Link>

        <div className="game-detail-icon">♟</div>

        <p className="eyebrow">STRATEGY GAME</p>

        <h1>Chess playground.</h1>

        <p>
          Think ahead, make your move, and enjoy a little
          friendly competition.
        </p>

        <div className="mode-grid">
          {/* Solo mode */}
          <div className="mode-card">
            <span>♟</span>
            <h3>Play solo</h3>
            <p>
              Challenge POGO AI and improve your chess skills.
            </p>

            <div
              style={{
                display: "grid",
                gap: "10px",
                marginTop: "18px",
              }}
            >
              {difficulties.map((difficulty) => (
                <Link
                  key={difficulty.name}
                  href={difficulty.href}
                  style={{
                    display: "block",
                    padding: "13px 16px",
                    borderRadius: "14px",
                    background: difficulty.color,
                    color: "#30283B",
                    textDecoration: "none",
                  }}
                >
                  <strong>{difficulty.name}</strong>
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      marginTop: "3px",
                    }}
                  >
                    {difficulty.level} · {difficulty.description}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Local multiplayer */}
          <div className="mode-card">
            <span>♧</span>

            <h3>Play together</h3>

            <p>
              Invite someone beside you and take turns
              playing on the same device.
            </p>

            <Link
              href="/games/chess/play?mode=local"
              style={{
                display: "inline-block",
                marginTop: "18px",
                padding: "13px 22px",
                borderRadius: "14px",
                background: "#FFE9B8",
                color: "#30283B",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Start local game →
            </Link>
          </div>
        </div>

        <p className="notice">
          Choose your opponent and start playing. Online
          multiplayer will be added separately.
        </p>
      </section>
    </main>
  );
}
