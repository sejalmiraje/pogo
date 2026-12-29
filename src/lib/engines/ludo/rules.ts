import {
  FINISH_PROGRESS,
  TOKENS_PER_PLAYER,
} from "./constants";

import type {
  LudoPlayer,
  LudoToken,
} from "./types";

export function hasPlayerWon(
  player: LudoPlayer
): boolean {
  return player.tokens.every(
    (token) =>
      token.progress === FINISH_PROGRESS
  );
}

export function countFinishedTokens(
  player: LudoPlayer
): number {
  return player.tokens.filter(
    (token) =>
      token.progress === FINISH_PROGRESS
  ).length;
}

export function countTokensInYard(
  player: LudoPlayer
): number {
  return player.tokens.filter(
    (token) => token.progress === -1
  ).length;
}

export function countTokensOnBoard(
  player: LudoPlayer
): number {
  return player.tokens.filter(
    (token) =>
      token.progress >= 0 &&
      token.progress < FINISH_PROGRESS
  ).length;
}

export function getPlayerProgress(
  player: LudoPlayer
): number {
  return player.tokens.reduce(
    (total, token) =>
      total + Math.max(0, token.progress),
    0
  );
}

export function getTokenStatus(
  token: LudoToken
): "yard" | "track" | "home" | "finished" {
  if (token.progress === -1) return "yard";

  if (token.progress === FINISH_PROGRESS) {
    return "finished";
  }

  if (token.progress >= 52) return "home";

  return "track";
}

export function getPlayerSummary(
  player: LudoPlayer
) {
  return {
    finished: countFinishedTokens(player),
    inYard: countTokensInYard(player),
    onBoard: countTokensOnBoard(player),
    total: TOKENS_PER_PLAYER,
  };
}