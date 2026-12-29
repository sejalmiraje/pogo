import {
  getLegalMovesForCurrentPlayer,
} from "./movement";

import {
  getTrackIndex,
  getTokensAtTrackPosition,
  isSafeSquare,
} from "./board";

import {
  FINISH_PROGRESS,
} from "./constants";

import type {
  LegalMove,
  LudoGameState,
} from "./types";

function evaluateMove(
  state: LudoGameState,
  move: LegalMove
): number {
  const player =
    state.players[state.currentPlayerIndex];

  const token = player.tokens.find(
    (item) => item.id === move.tokenId
  );

  if (!token) return -Infinity;

  let score = 0;

  // Winning a token's journey is highly valuable.
  if (move.finishes) {
    score += 1000;
  }

  // Captures are strategically valuable.
  score += move.captures.length * 150;

  // Moving a token out of the yard.
  if (move.fromProgress === -1) {
    score += 80;
  }

  // Reward progress toward home.
  score +=
    (move.toProgress - Math.max(0, move.fromProgress)) *
    2;

  // Prefer moving tokens closer to completion.
  if (move.toProgress >= 52) {
    score += 35;
  }

  // Prefer safe track positions.
  const destination = getTrackIndex(
    player,
    move.toProgress
  );

  if (
    destination !== null &&
    isSafeSquare(destination)
  ) {
    score += 25;
  }

  // Penalize positions that opponents could capture.
  if (destination !== null) {
    const occupants = getTokensAtTrackPosition(
      state.players,
      destination
    );

    const hasFriendlyStack = occupants.some(
      (occupant) =>
        occupant.playerId === player.id &&
        occupant.id !== token.id
    );

    if (!isSafeSquare(destination) && !hasFriendlyStack) {
      score -= 15;
    }
  }

  // Slightly prefer advancing tokens already on the board.
  if (move.fromProgress >= 0) {
    score += 5;
  }

  return score;
}

export function chooseAIMove(
  state: LudoGameState
): LegalMove | null {
  const moves = getLegalMovesForCurrentPlayer(state);

  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    const score = evaluateMove(state, move);

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}