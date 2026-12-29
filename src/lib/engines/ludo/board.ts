import {
  FINISH_PROGRESS,
  SAFE_SQUARES,
  TRACK_LENGTH,
} from "./constants";

import type {
  LudoPlayer,
  LudoToken,
} from "./types";

export function getTrackIndex(
  player: LudoPlayer,
  progress: number
): number | null {
  if (progress < 0 || progress >= TRACK_LENGTH) {
    return null;
  }

  return (player.startIndex + progress) % TRACK_LENGTH;
}

export function isSafeSquare(
  trackIndex: number
): boolean {
  return SAFE_SQUARES.has(trackIndex);
}

export function isOnTrack(
  token: LudoToken
): boolean {
  return token.progress >= 0 &&
    token.progress < TRACK_LENGTH;
}

export function isInHomeLane(
  token: LudoToken
): boolean {
  return token.progress >= TRACK_LENGTH &&
    token.progress < FINISH_PROGRESS;
}

export function isFinished(
  token: LudoToken
): boolean {
  return token.progress === FINISH_PROGRESS;
}

export function getTokensAtTrackPosition(
  players: LudoPlayer[],
  trackIndex: number
): LudoToken[] {
  const result: LudoToken[] = [];

  for (const player of players) {
    for (const token of player.tokens) {
      const position = getTrackIndex(
        player,
        token.progress
      );

      if (position === trackIndex) {
        result.push(token);
      }
    }
  }

  return result;
}

export function getBlockadePositions(
  players: LudoPlayer[]
): Set<number> {
  const positions = new Map<number, string[]>();

  for (const player of players) {
    for (const token of player.tokens) {
      const position = getTrackIndex(
        player,
        token.progress
      );

      if (position === null) continue;

      const existing = positions.get(position) ?? [];

      existing.push(token.playerId);

      positions.set(position, existing);
    }
  }

  const blockades = new Set<number>();

  for (const [position, owners] of positions) {
    const samePlayerCount = new Map<string, number>();

    for (const owner of owners) {
      samePlayerCount.set(
        owner,
        (samePlayerCount.get(owner) ?? 0) + 1
      );
    }

    if (
      [...samePlayerCount.values()].some(
        (count) => count >= 2
      )
    ) {
      blockades.add(position);
    }
  }

  return blockades;
}