import {
  DICE_MAX,
  DICE_MIN,
  FINISH_PROGRESS,
  PLAYER_CONFIG,
  PLAYER_ORDER,
  THREE_SIXES_LIMIT,
  TOKENS_PER_PLAYER,
} from "./constants";

import {
  getLegalMovesForCurrentPlayer,
} from "./movement";

import {
  hasPlayerWon,
} from "./rules";

import type {
  GameMode,
  LudoGameState,
  LudoPlayer,
  LudoToken,
  MoveResult,
  PlayerId,
} from "./types";

function createPlayer(
  id: PlayerId,
  isAI: boolean
): LudoPlayer {
  const config = PLAYER_CONFIG[id];

  return {
    id,
    name: config.name,
    color: config.color,
    startIndex: config.startIndex,
    isAI,
    tokens: Array.from(
      { length: TOKENS_PER_PLAYER },
      (_, index): LudoToken => ({
        id: `${id}-${index + 1}`,
        playerId: id,
        tokenNumber: index + 1,
        progress: -1,
      })
    ),
  };
}

export function createLudoGame(
  mode: GameMode,
  playerCount = 4
): LudoGameState {
  const validCount = Math.min(
    4,
    Math.max(2, Math.floor(playerCount))
  );

  // For a two-player game, use opposite corners.
  const selectedPlayers =
    validCount === 2
      ? ["red", "yellow"]
      : PLAYER_ORDER.slice(0, validCount);

  const players = selectedPlayers.map(
    (id, index) =>
      createPlayer(
        id as PlayerId,
        mode === "solo" && index !== 0
      )
  );

  return {
    mode,
    players,
    currentPlayerIndex: 0,
    diceValue: null,
    consecutiveSixes: 0,
    winner: null,
    isGameOver: false,
    moveHistory: [],
    message: `${players[0].name}'s turn. Roll the dice.`,
  };
}

export function getCurrentPlayer(
  state: LudoGameState
): LudoPlayer {
  return state.players[state.currentPlayerIndex];
}

function advanceTurn(
  state: LudoGameState
): LudoGameState {
  const nextIndex =
    (state.currentPlayerIndex + 1) %
    state.players.length;

  const nextPlayer = state.players[nextIndex];

  return {
    ...state,
    currentPlayerIndex: nextIndex,
    diceValue: null,
    consecutiveSixes: 0,
    message: `${nextPlayer.name}'s turn. Roll the dice.`,
  };
}

export function rollDice(
  state: LudoGameState,
  random: () => number = Math.random
): LudoGameState {
  if (state.isGameOver) return state;

  if (state.diceValue !== null) {
    return {
      ...state,
      message: "Move one of your highlighted tokens first.",
    };
  }

  const roll =
    Math.floor(random() * (DICE_MAX - DICE_MIN + 1)) +
    DICE_MIN;

  const player = getCurrentPlayer(state);

  const sixCount =
    roll === 6
      ? state.consecutiveSixes + 1
      : 0;

  // Three consecutive sixes forfeit the turn.
  if (sixCount === THREE_SIXES_LIMIT) {
    const forfeitedState = {
      ...state,
      moveHistory: [
        ...state.moveHistory,
        `${player.name} rolled three consecutive sixes. Turn forfeited.`,
      ],
      message: `${player.name} rolled three sixes. Turn forfeited.`,
    };

    return advanceTurn(forfeitedState);
  }

  const rolledState: LudoGameState = {
    ...state,
    diceValue: roll,
    consecutiveSixes: sixCount,
    message: `${player.name} rolled ${roll}.`,
  };

  const legalMoves =
    getLegalMovesForCurrentPlayer(rolledState);

  if (legalMoves.length > 0) {
    return rolledState;
  }

  // No legal move: a six grants another roll.
  if (roll === 6) {
    return {
      ...rolledState,
      diceValue: null,
      message: `${player.name} rolled a six but has no legal move. Roll again.`,
      moveHistory: [
        ...state.moveHistory,
        `${player.name} rolled 6 but had no legal move.`,
      ],
    };
  }

  // No legal move and no bonus roll.
  const passedState = {
    ...rolledState,
    moveHistory: [
      ...state.moveHistory,
      `${player.name} rolled ${roll} but had no legal move.`,
    ],
  };

  return advanceTurn(passedState);
}

export function moveToken(
  state: LudoGameState,
  tokenId: string
): MoveResult | null {
  if (
    state.isGameOver ||
    state.diceValue === null
  ) {
    return null;
  }

  const legalMoves =
    getLegalMovesForCurrentPlayer(state);

  const move = legalMoves.find(
    (item) => item.tokenId === tokenId
  );

  if (!move) return null;

  const player = getCurrentPlayer(state);

  const updatedPlayers = state.players.map(
    (currentPlayer) => ({
      ...currentPlayer,
      tokens: currentPlayer.tokens.map(
        (token) => {
          if (move.captures.includes(token.id)) {
            return {
              ...token,
              progress: -1,
            };
          }

          if (token.id === tokenId) {
            return {
              ...token,
              progress: move.toProgress,
            };
          }

          return token;
        }
      ),
    })
  );

  const updatedPlayer = updatedPlayers.find(
    (item) => item.id === player.id
  )!;

  const won = hasPlayerWon(updatedPlayer);

  const captured = move.captures;

  const extraTurn =
    !won &&
    (state.diceValue === 6 || captured.length > 0);

  const actionDescription = move.finishes
    ? `${player.name} brought token ${move.tokenId} home.`
    : captured.length > 0
      ? `${player.name} captured ${captured.length} token(s).`
      : `${player.name} moved token ${move.tokenId}.`;

  const newState: LudoGameState = {
    ...state,
    players: updatedPlayers,
    diceValue: null,
    winner: won ? player.id : null,
    isGameOver: won,
    message: won
      ? `${player.name} wins! All four tokens reached home.`
      : captured.length > 0
        ? `${actionDescription} Roll again!`
        : state.diceValue === 6
          ? `${actionDescription} Roll again!`
          : `${actionDescription}`,
    moveHistory: [
      ...state.moveHistory,
      actionDescription,
    ],
  };

  if (won) {
    return {
      state: newState,
      captured,
      finished: move.finishes,
      extraTurn: false,
    };
  }

  if (extraTurn) {
    return {
      state: newState,
      captured,
      finished: move.finishes,
      extraTurn: true,
    };
  }

  return {
    state: advanceTurn(newState),
    captured,
    finished: move.finishes,
    extraTurn: false,
  };
}

export function restartLudoGame(
  state: LudoGameState
): LudoGameState {
  return createLudoGame(
    state.mode,
    state.players.length
  );
}

export function getPlayerById(
  state: LudoGameState,
  playerId: PlayerId
): LudoPlayer | undefined {
  return state.players.find(
    (player) => player.id === playerId
  );
}

export function getTokenById(
  state: LudoGameState,
  tokenId: string
): LudoToken | undefined {
  for (const player of state.players) {
    const token = player.tokens.find(
      (token) => token.id === tokenId
    );

    if (token) return token;
  }

  return undefined;
}

export function isPlayerTurn(
  state: LudoGameState,
  playerId: PlayerId
): boolean {
  return getCurrentPlayer(state).id === playerId;
}