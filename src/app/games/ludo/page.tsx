import Link from "next/link";

const modes = [
  {
    title: "Solo",
    description: "Play against three computer opponents.",
    href: "/games/ludo/play?mode=solo&players=4",
  },
  {
    title: "Local Multiplayer",
    description: "Play together on one device.",
    href: "/games/ludo/play?mode=local&players=2",
  },
];

export default function LudoPage() {
  return (
    <main className="ludo-mode-page">
      <Link href="/" className="ludo-back">← Back to POGO</Link>

      <section className="ludo-mode-content">
        <span className="ludo-eyebrow">MALLOWBYTE GAME ROOM</span>
        <h1>Let the race begin.</h1>
        <p>Roll the dice, move your tokens, and race home.</p>

        <div className="ludo-mode-cards">
          {modes.map((mode) => (
            <Link href={mode.href} className="ludo-mode-card" key={mode.title}>
              <span className="ludo-mode-icon">
                {mode.title === "Solo" ? "♟" : "♟ ♟"}
              </span>
              <h2>{mode.title}</h2>
              <p>{mode.description}</p>
              <span className="ludo-mode-action">Choose mode →</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}