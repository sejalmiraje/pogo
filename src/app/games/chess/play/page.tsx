
import Link from "next/link";
import ChessBoard from "@/components/chess/ChessBoard";

type ChessPageProps = {
  searchParams: Promise<{
    mode?: string;
    difficulty?: string;
  }>;
};

const allowedDifficulties = ["easy", "medium", "hard"] as const;

type Difficulty = (typeof allowedDifficulties)[number];

export default async function ChessPlayPage({
  searchParams,
}: ChessPageProps) {
  const params = await searchParams;

  const mode = params.mode === "solo" ? "solo" : "local";

  const difficulty: Difficulty = allowedDifficulties.includes(
    params.difficulty as Difficulty
  )
    ? (params.difficulty as Difficulty)
    : "easy";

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

      <section className="page-intro">
        <p className="eyebrow">POGO GAME ROOM</p>

        <h1>
          Chess <em>playground.</em>
        </h1>

        <p>
          {mode === "solo"
            ? `You are playing against POGO AI (${difficulty}). You play White.`
            : "Local two-player game — take turns on the same device."}
        </p>
      </section>

      <ChessBoard
        mode={mode}
        difficulty={difficulty}
      />

      <p className="notice">
        <Link href="/games/chess">
          ← Back to Chess mode selection
        </Link>
      </p>
    </main>
  );
}
