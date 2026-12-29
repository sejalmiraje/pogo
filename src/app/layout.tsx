import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "POGO — Your happy place to play",
  description: "A whimsical online playground for board games, puzzles and friends."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
