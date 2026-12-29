
import { Chess } from "chess.js";
import type { Move } from "chess.js";

export type ChessDifficulty = "easy" | "medium" | "hard";

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000,
};

const MATE_SCORE = 100000;

function evaluatePosition(game: Chess): number {
  // Positive scores favor White; negative scores favor Black.
  let score = 0;

  const board = game.board();

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];

      if (!piece) continue;

      const sign = piece.color === "w" ? 1 : -1;
      const material = PIECE_VALUES[piece.type];

      // Reward pieces for occupying central squares.
      const centerDistance =
        Math.abs(col - 3.5) + Math.abs(row - 3.5);

      const centerBonus =
        piece.type === "n" || piece.type === "b"
          ? (7 - centerDistance) * 5
          : piece.type === "q"
            ? (7 - centerDistance) * 2
            : 0;

      // Reward pawns for advancing toward promotion.
      const pawnBonus =
        piece.type === "p"
          ? (piece.color === "w" ? 6 - row : row - 1) * 8
          : 0;

      score += sign * (material + centerBonus + pawnBonus);
    }
  }

  return score;
}

function evaluateGame(game: Chess, depth: number): number {
  if (game.isCheckmate()) {
    // The side whose turn it is has been checkmated.
    return game.turn() === "w"
      ? -MATE_SCORE - depth
      : MATE_SCORE + depth;
  }

  if (game.isDraw()) return 0;

  return evaluatePosition(game);
}

function orderMoves(moves: Move[]): Move[] {
  // Search captures and promotions before quieter moves.
  return [...moves].sort((a, b) => {
    const score = (move: Move) => {
      let value = 0;

      if (move.captured) {
        value += PIECE_VALUES[move.captured] * 10;
        value -= PIECE_VALUES[move.piece];
      }

      if (move.promotion) {
        value += PIECE_VALUES[move.promotion];
      }

      return value;
    };

    return score(b) - score(a);
  });
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number
): number {
  if (game.isGameOver() || depth === 0) {
    return evaluateGame(game, depth);
  }

  const moves = orderMoves(game.moves({ verbose: true }));
  const maximizing = game.turn() === "w";

  if (maximizing) {
    let bestScore = -Infinity;

    for (const move of moves) {
      game.move(move);

      const score = minimax(game, depth - 1, alpha, beta);

      game.undo();

      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);

      if (beta <= alpha) break;
    }

    return bestScore;
  }

  let bestScore = Infinity;

  for (const move of moves) {
    game.move(move);

    const score = minimax(game, depth - 1, alpha, beta);

    game.undo();

    bestScore = Math.min(bestScore, score);
    beta = Math.min(beta, bestScore);

    if (beta <= alpha) break;
  }

  return bestScore;
}

export function getBestChessMove(
  game: Chess,
  difficulty: ChessDifficulty
): Move | null {
  if (game.isGameOver()) return null;

  const legalMoves = game.moves({ verbose: true });

  if (legalMoves.length === 0) return null;

  // Easy: choose a random legal move.
  if (difficulty === "easy") {
    return legalMoves[
      Math.floor(Math.random() * legalMoves.length)
    ];
  }

  // Medium and Hard use progressively deeper searches.
  const depth = difficulty === "medium" ? 2 : 3;

  const maximizing = game.turn() === "w";

  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMoves: Move[] = [];

  for (const move of orderMoves(legalMoves)) {
    game.move(move);

    const score = minimax(
      game,
      depth - 1,
      -Infinity,
      Infinity
    );

    game.undo();

    const isBetter = maximizing
      ? score > bestScore
      : score < bestScore;

    if (isBetter) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  // Randomize equally good moves to avoid repetitive play.
  return bestMoves[
    Math.floor(Math.random() * bestMoves.length)
  ] ?? null;
}
