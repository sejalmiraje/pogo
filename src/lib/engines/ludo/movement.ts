import {
  FINISH_PROGRESS,
  TRACK_LENGTH,
} from "./constants";

import {
  getBlockadePositions,
  getTrackIndex,
  getTokensAtTrackPosition,
  isSafeSquare,
} from "./board";

import type {
  LegalMove,
  LudoGameState,
  LudoPlayer,
  LudoToken,
} from "./types";

function getPlayer(
  state: LudoGameState,
  playerId: string
): LudoPlayer | undefined {
  return state.players.find(
    (player) => player.id === playerId
  );
}

function getToken(
  state: LudoGameState,
  tokenId: string
): LudoToken | undefined {
  for (const player of state.players) {
    const token = player.tokens.find(
      (item) => item.id === tokenId
    );

    if (token) return token;
  }

  return undefined;
}

export function canMoveToken(
  state: LudoGameState,
  token: LudoToken,
  diceValue: number
): boolean {
  if (
    diceValue < 1 ||
    diceValue > 6 ||
    token.progress === FINISH_PROGRESS
  ) {
    return false;
  }

  const player = getPlayer(state, token.playerId);

  if (!player) return false;

  // A token in the yard can enter only on a six.
  if (token.progress === -1) {
    return diceValue === 6;
  }

  const destination = token.progress + diceValue;

  // Exact roll required to finish.
  if (destination > FINISH_PROGRESS) {
    return false;
  }

  const blockades = getBlockadePositions(
    state.players
  );

  // Check every square crossed on the shared track.
  for (
    let progress = token.progress + 1;
    progress <= Math.min(
      destination,
      TRACK_LENGTH - 1
    );
    progress++
  ) {
    const position = getTrackIndex(
      player,
      progress
    );

    if (
      position !== null &&
      blockades.has(position)
    ) {
      return false;
    }
  }

  const finalTrackPosition = getTrackIndex(
    player,
    destination
  );

  if (finalTrackPosition !== null) {
    const occupants = getTokensAtTrackPosition(
      state.players,
      finalTrackPosition
    );

    const opponentTokens = occupants.filter(
      (occupant) =>
        occupant.playerId !== token.playerId
    );

    // Opponent blockades cannot be landed on.
    if (opponentTokens.length >= 2) {
      return false;
    }
  }

  return true;
}

export function getLegalMoves(
  state: LudoGameState,
  diceValue: number
): LegalMove[] {
  if (state.isGameOver) return [];

  const player =
    state.players[state.currentPlayerIndex];

  if (!player) return [];

  const moves: LegalMove[] = [];

  for (const token of player.tokens) {
    if (
      !canMoveToken(state, token, diceValue)
    ) {
      continue;
    }

    const destination =
      token.progress === -1
        ? 0
        : token.progress + diceValue;

    const trackPosition = getTrackIndex(
      player,
      destination
    );

    let captures: string[] = [];

    if (
      trackPosition !== null &&
      !isSafeSquare(trackPosition)
    ) {
      const occupants = getTokensAtTrackPosition(
        state.players,
        trackPosition
      );

      captures = occupants
        .filter(
          (occupant) =>
            occupant.playerId !== player.id
        )
        .map((occupant) => occupant.id);
    }

    moves.push({
      tokenId: token.id,
      fromProgress: token.progress,
      toProgress: destination,
      captures,
      finishes: destination === FINISH_PROGRESS,
    });
  }

  return moves;
}

export function getLegalMovesForCurrentPlayer(
  state: LudoGameState
): LegalMove[] {
  if (state.diceValue === null) return [];

  return getLegalMoves(
    state,
    state.diceValue
  );
}

export function findLegalMove(
  state: LudoGameState,
  tokenId: string
): LegalMove | undefined {
  const token = getToken(state, tokenId);

  if (!token) return undefined;

  return getLegalMovesForCurrentPlayer(state)
    .find((move) => move.tokenId === tokenId);
}