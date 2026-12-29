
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

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = games.find((item) => item.slug === slug);

  if (!game) notFound();

  return (
    <main>
      <h1>{game.name}</h1>
      <p>{game.description}</p>
      <Link href="/">Back to games</Link>
    </main>
  );
}
