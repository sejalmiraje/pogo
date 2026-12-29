
import type { Square } from "chess.js";

export type ChessDifficulty = "easy" | "medium" | "hard";

export type ChessMode =
  | "solo"
  | "local"
  | "online";

export interface ChessMove {
  from: Square;
  to: Square;
  promotion?: "q" | "r" | "b" | "n";
}

export interface ChessGameStatus {
  isGameOver: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  isThreefoldRepetition: boolean;
  isInsufficientMaterial: boolean;
  message: string;
}

export interface ChessGameState {
  fen: string;
  turn: "w" | "b";
  history: string[];
  status: ChessGameStatus;
}
