
import Link from "next/link";
import LudoBoard from "@/components/ludo/LudoBoard";
import type { GameMode } from "@/lib/engines/ludo";

type PageProps = {
  searchParams: Promise<{
    mode?: string;
    players?: string;
  }>;
};

export default async function LudoPlayPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const mode: GameMode = params.mode === "local" ? "local" : "solo";
  const requestedPlayers = Number(params.players);
  const playerCount =
    mode === "solo"
      ? 4
      : [2, 3, 4].includes(requestedPlayers)
        ? requestedPlayers
        : 2;

  return (
    <main className="ludo-play-page">
      <header className="ludo-play-header">
        <Link href="/games/ludo" className="ludo-back">
          ← Game menu
        </Link>
        <div>
          <span className="ludo-eyebrow">POGO / CLASSIC GAMES</span>
          <h1>Ludo</h1>
        </div>
        <span className="ludo-mode-label">
          {mode === "solo" ? "SOLO · VS AI" : `LOCAL · ${playerCount} PLAYERS`}
        </span>
      </header>

      <LudoBoard mode={mode} playerCount={playerCount} />
    </main>
  );
}