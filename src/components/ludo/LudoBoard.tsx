"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameMode, PlayerId } from "@/lib/engines/ludo/types";

type Token = {
  id: string;
  playerId: PlayerId;
  tokenNumber: number;
  progress: number;
};

type Player = {
  id: PlayerId;
  name: string;
  color: string;
  startIndex: number;
  isAI: boolean;
  tokens: Token[];
};

type GameState = {
  players: Player[];
  currentPlayerIndex: number;
  diceValue: number | null;
  consecutiveSixes: number;
  winner: PlayerId | null;
  message: string;
  history: string[];
};

type Props = {
  mode: GameMode;
  playerCount: number;
};

const PLAYER_ORDER: PlayerId[] = ["red", "green", "yellow", "blue"];

const COLORS: Record<PlayerId, string> = {
  red: "#ed6b75",
  green: "#55b98b",
  yellow: "#e9bd52",
  blue: "#7298e8",
};

const START_INDEX: Record<PlayerId, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

const SAFE_SQUARES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// The 52 shared squares, in clockwise order.
const TRACK: [number, number][] = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6],
  [0, 6], [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13],
  [6, 14], [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8],
  [14, 8], [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],
  [8, 0], [7, 0], [6, 0],
];

const HOME_LANES: Record<PlayerId, [number, number][]> = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
  green: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
  blue: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
};

const YARD_POSITIONS: Record<PlayerId, [number, number][]> = {
  red: [[2, 2], [2, 4], [4, 2], [4, 4]],
  green: [[2, 10], [2, 12], [4, 10], [4, 12]],
  blue: [[10, 2], [10, 4], [12, 2], [12, 4]],
  yellow: [[10, 10], [10, 12], [12, 10], [12, 12]],
};

function createGame(mode: GameMode, requestedCount: number): GameState {
  const count = mode === "solo"
    ? 4
    : Math.max(2, Math.min(4, requestedCount));

  const players: Player[] = PLAYER_ORDER.slice(0, count).map(
    (id, index) => ({
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      color: COLORS[id],
      startIndex: START_INDEX[id],
      isAI: mode === "solo" && index !== 0,
      tokens: Array.from({ length: 4 }, (_, tokenNumber) => ({
        id: `${id}-${tokenNumber}`,
        playerId: id,
        tokenNumber,
        progress: -1,
      })),
    }),
  );

  return {
    players,
    currentPlayerIndex: 0,
    diceValue: null,
    consecutiveSixes: 0,
    winner: null,
    message: `${players[0].name}'s turn. Roll the dice!`,
    history: [],
  };
}

function getCurrentPlayer(game: GameState): Player {
  return game.players[game.currentPlayerIndex];
}

function getTrackIndex(player: Player, progress: number): number | null {
  if (progress < 0 || progress >= 52) return null;
  return (player.startIndex + progress) % 52;
}

// Always returns a valid board coordinate.
function getTokenPosition(
  player: Player,
  token: Token,
): [number, number] {
  if (token.progress === -1) {
    return YARD_POSITIONS[player.id][token.tokenNumber];
  }

  if (token.progress >= 52 && token.progress <= 57) {
    return HOME_LANES[player.id][token.progress - 52];
  }

  if (token.progress === 58) {
    return [7, 7];
  }

  const trackIndex = getTrackIndex(player, token.progress);

  if (trackIndex === null) {
    return YARD_POSITIONS[player.id][token.tokenNumber];
  }

  return TRACK[trackIndex];
}

function getBlockades(players: Player[]) {
  const positions = new Map<number, Map<PlayerId, number>>();

  for (const player of players) {
    for (const token of player.tokens) {
      const index = getTrackIndex(player, token.progress);
      if (index === null) continue;

      const owners = positions.get(index) ?? new Map<PlayerId, number>();
      owners.set(player.id, (owners.get(player.id) ?? 0) + 1);
      positions.set(index, owners);
    }
  }

  const result = new Map<number, PlayerId>();

  for (const [position, owners] of positions) {
    for (const [owner, count] of owners) {
      if (count >= 2) result.set(position, owner);
    }
  }

  return result;
}

function getLegalTokens(game: GameState): Token[] {
  if (game.diceValue === null || game.winner !== null) return [];

  const player = getCurrentPlayer(game);
  const dice = game.diceValue;
  const blockades = getBlockades(game.players);

  return player.tokens.filter((token) => {
    if (token.progress === 58) return false;

    if (token.progress === -1) {
      if (dice !== 6) return false;

      const entryIndex = player.startIndex;
      const blockadeOwner = blockades.get(entryIndex);

      return !blockadeOwner || blockadeOwner === player.id;
    }

    const destination = token.progress + dice;

    if (destination > 58) return false;

    // Check every shared-track square crossed by this token.
    const lastTrackProgress = Math.min(destination, 51);

    for (
      let progress = token.progress + 1;
      progress <= lastTrackProgress;
      progress++
    ) {
      const index = getTrackIndex(player, progress);
      if (index === null) continue;

      const blockadeOwner = blockades.get(index);

      if (blockadeOwner && blockadeOwner !== player.id) {
        return false;
      }
    }

    return true;
  });
}

function advancePlayer(game: GameState, message: string): GameState {
  const nextIndex = (game.currentPlayerIndex + 1) % game.players.length;

  return {
    ...game,
    currentPlayerIndex: nextIndex,
    diceValue: null,
    consecutiveSixes: 0,
    message,
  };
}

function rollGameDice(game: GameState): GameState {
  if (game.diceValue !== null || game.winner !== null) return game;

  const dice = Math.floor(Math.random() * 6) + 1;
  const player = getCurrentPlayer(game);
  const sixes = dice === 6 ? game.consecutiveSixes + 1 : 0;

  if (dice === 6 && sixes === 3) {
    const updated = {
      ...game,
      diceValue: null,
      consecutiveSixes: 0,
      history: [...game.history, `${player.name} rolled three consecutive sixes.`],
    };

    return advancePlayer(
      updated,
      `${player.name} rolled three sixes. Turn forfeited!`,
    );
  }

  const rolled: GameState = {
    ...game,
    diceValue: dice,
    consecutiveSixes: sixes,
    message: `${player.name} rolled ${dice}.`,
    history: [...game.history, `${player.name} rolled ${dice}.`],
  };

  if (getLegalTokens(rolled).length === 0) {
    if (dice === 6) {
      return {
        ...rolled,
        diceValue: null,
        message: `${player.name} has no legal move, but gets another roll for rolling six!`,
      };
    }

    return advancePlayer(
      { ...rolled, diceValue: null },
      `${player.name} has no legal moves. Turn passed.`,
    );
  }

  return rolled;
}

function moveGameToken(game: GameState, tokenId: string): GameState {
  const player = getCurrentPlayer(game);
  const token = player.tokens.find((item) => item.id === tokenId);
  const legal = getLegalTokens(game);

  if (!token || !legal.some((item) => item.id === tokenId)) {
    return game;
  }

  const dice = game.diceValue!;

  const destination = token.progress === -1
    ? 0
    : token.progress + dice;

  const newProgress = destination;
  const newPlayers = game.players.map((item) => ({
    ...item,
    tokens: item.tokens.map((piece) => ({ ...piece })),
  }));

  const movingPlayer = newPlayers.find((item) => item.id === player.id)!;
  const movingToken = movingPlayer.tokens.find((item) => item.id === tokenId)!;

  movingToken.progress = newProgress;

  let captured = 0;
  const destinationTrackIndex = getTrackIndex(
    movingPlayer,
    newProgress,
  );

  if (
    destinationTrackIndex !== null &&
    !SAFE_SQUARES.has(destinationTrackIndex)
  ) {
    for (const opponent of newPlayers) {
      if (opponent.id === movingPlayer.id) continue;

      for (const opponentToken of opponent.tokens) {
        const opponentIndex = getTrackIndex(
          opponent,
          opponentToken.progress,
        );

        if (opponentIndex === destinationTrackIndex) {
          opponentToken.progress = -1;
          captured++;
        }
      }
    }
  }

  const finished = newProgress === 58;
  const playerWon = movingPlayer.tokens.every(
    (piece) => piece.progress === 58,
  );

  const description = finished
    ? `${player.name} brought a token home!`
    : captured > 0
      ? `${player.name} captured ${captured} opponent token(s)!`
      : `${player.name} moved token ${token.tokenNumber + 1}.`;

  const updated: GameState = {
    ...game,
    players: newPlayers,
    diceValue: null,
    winner: playerWon ? player.id : null,
    message: playerWon
      ? `${player.name} wins the game!`
      : description,
    history: [...game.history, description],
  };

  if (playerWon) return updated;

  // Rolling a six or capturing grants another roll.
  if (dice === 6 || captured > 0) {
    return {
      ...updated,
      message: `${description} ${player.name} gets another roll!`,
    };
  }

  return advancePlayer(updated, `${description} Next player's turn.`);
}

function chooseAIMove(game: GameState): Token | undefined {
  const player = getCurrentPlayer(game);
  const legal = getLegalTokens(game);

  if (legal.length === 0) return undefined;

  const scored = legal.map((token) => {
    const destination = token.progress === -1
      ? 0
      : token.progress + game.diceValue!;

    let score = 0;

    if (destination === 58) score += 1000;
    if (token.progress === -1) score += 80;
    if (destination >= 52) score += 100;

    const index = getTrackIndex(player, destination);

    if (index !== null) {
      if (SAFE_SQUARES.has(index)) score += 35;

      for (const opponent of game.players) {
        if (opponent.id === player.id) continue;

        for (const opponentToken of opponent.tokens) {
          if (getTrackIndex(opponent, opponentToken.progress) === index) {
            score += SAFE_SQUARES.has(index) ? 0 : 150;
          }
        }
      }
    }

    score += destination;
    score += Math.random() * 5;

    return { token, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].token;
}

export default function LudoBoard({ mode, playerCount }: Props) {
  const [game, setGame] = useState<GameState>(() =>
    createGame(mode, playerCount),
  );

  const currentPlayer = getCurrentPlayer(game);
  const legalTokens = useMemo(() => getLegalTokens(game), [game]);

  const trackCells = useMemo(() => {
    const result = new Map<string, number>();

    TRACK.forEach(([row, col], index) => {
      result.set(`${row}-${col}`, index);
    });

    return result;
  }, []);

  const handleRoll = useCallback(() => {
    setGame((previous) => {
      if (getCurrentPlayer(previous).isAI) return previous;
      return rollGameDice(previous);
    });
  }, []);

  const handleTokenClick = useCallback((tokenId: string) => {
    setGame((previous) => {
      if (getCurrentPlayer(previous).isAI) return previous;
      return moveGameToken(previous, tokenId);
    });
  }, []);

  const restart = () => {
    setGame(createGame(mode, playerCount));
  };

  // Computer opponents automatically roll and select a legal move.
  useEffect(() => {
    if (!currentPlayer.isAI || game.winner !== null) return;

    const timer = window.setTimeout(() => {
      setGame((previous) => {
        if (!getCurrentPlayer(previous).isAI || previous.winner !== null) {
          return previous;
        }

        if (previous.diceValue === null) {
          return rollGameDice(previous);
        }

        const move = chooseAIMove(previous);

        return move
          ? moveGameToken(previous, move.id)
          : previous;
      });
    }, 850);

    return () => window.clearTimeout(timer);
  }, [game]);

  return (
    <section className="ludo-game-layout">
      <div className="ludo-board-column">
        <div className="ludo-board-shell">
          <div className="ludo-board">
            <div className="ludo-yard yard-red">
              <span>RED</span>
              <div className="yard-inner" />
            </div>

            <div className="ludo-yard yard-green">
              <span>GREEN</span>
              <div className="yard-inner" />
            </div>

            <div className="ludo-yard yard-blue">
              <span>BLUE</span>
              <div className="yard-inner" />
            </div>

            <div className="ludo-yard yard-yellow">
              <span>YELLOW</span>
              <div className="yard-inner" />
            </div>

            {Array.from({ length: 225 }, (_, index) => {
              const row = Math.floor(index / 15);
              const col = index % 15;
              const trackIndex = trackCells.get(`${row}-${col}`);

              const homeEntry = Object.entries(HOME_LANES).find(
                ([, lane]) =>
                  lane.some(([r, c]) => r === row && c === col),
              );

              const isCenter = row === 7 && col === 7;
              const isSafe =
                trackIndex !== undefined &&
                SAFE_SQUARES.has(trackIndex);

              return (
                <div
                  key={`${row}-${col}`}
                  className={[
                    "ludo-cell",
                    trackIndex !== undefined ? "track-cell" : "",
                    isSafe ? "safe-cell" : "",
                    homeEntry ? `home-cell home-${homeEntry[0]}` : "",
                    isCenter ? "center-cell" : "",
                  ].join(" ")}
                  style={{
                    gridRow: row + 1,
                    gridColumn: col + 1,
                  }}
                >
                  {isSafe && <span className="safe-star">★</span>}
                  {isCenter && <span className="center-mark">✦</span>}
                </div>
              );
            })}

            {game.players.flatMap((player) =>
              player.tokens.map((token) => {
                const [row, col] = getTokenPosition(player, token);
                const isLegal = legalTokens.some(
                  (item) => item.id === token.id,
                );

                return (
                  <button
                    key={token.id}
                    type="button"
                    className={[
                      "ludo-token",
                      `token-${player.id}`,
                      isLegal ? "token-legal" : "",
                      token.progress === 58 ? "token-finished" : "",
                    ].join(" ")}
                    style={{
                      gridRow: row + 1,
                      gridColumn: col + 1,
                      backgroundColor: player.color,
                    }}
                    disabled={
                      !isLegal ||
                      currentPlayer.isAI ||
                      game.winner !== null
                    }
                    onClick={() => handleTokenClick(token.id)}
                    aria-label={`${player.name} token ${token.tokenNumber + 1}`}
                    title={`${player.name} token ${token.tokenNumber + 1}`}
                  >
                    {token.progress === 58
                      ? "★"
                      : token.tokenNumber + 1}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <p className="ludo-board-note">
          Roll the dice and select one of your highlighted tokens.
        </p>
      </div>

      <aside className="ludo-sidebar">
        <div className="ludo-status-card">
          <span className="ludo-eyebrow">CURRENT TURN</span>

          <div className="ludo-current-player">
            <span
              className="player-color-dot"
              style={{ background: currentPlayer.color }}
            />
            <strong>{currentPlayer.name}</strong>
          </div>

          <p>{game.message}</p>
          {currentPlayer.isAI && (
            <p>Computer is playing...</p>
          )}
        </div>

        <div className="ludo-dice-card">
          <span className="ludo-eyebrow">DICE</span>

          <button
            type="button"
            className="ludo-dice"
            onClick={handleRoll}
            disabled={
              game.diceValue !== null ||
              currentPlayer.isAI ||
              game.winner !== null
            }
          >
            {game.diceValue ?? "⚄"}
          </button>

          <button
            type="button"
            className="ludo-roll-button"
            onClick={handleRoll}
            disabled={
              game.diceValue !== null ||
              currentPlayer.isAI ||
              game.winner !== null
            }
          >
            {game.diceValue === null ? "ROLL DICE" : "SELECT A TOKEN"}
          </button>
        </div>

        <div className="ludo-players-card">
          <div className="ludo-card-heading">
            <span className="ludo-eyebrow">PLAYERS</span>
            <span>{game.players.length} players</span>
          </div>

          {game.players.map((player) => {
            const homeCount = player.tokens.filter(
              (token) => token.progress === 58,
            ).length;

            return (
              <div
                key={player.id}
                className={[
                  "ludo-player-row",
                  currentPlayer.id === player.id ? "active-player" : "",
                ].join(" ")}
              >
                <span
                  className="player-color-dot"
                  style={{ background: player.color }}
                />

                <div className="ludo-player-info">
                  <strong>{player.name}</strong>
                  <small>{player.isAI ? "Computer" : "Human"}</small>
                </div>

                <span className="ludo-token-count">
                  {homeCount}/4 home
                </span>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="ludo-restart-button"
          onClick={restart}
        >
          Restart game
        </button>
      </aside>

      {game.winner !== null && (
        <div className="ludo-winner-overlay">
          <div className="ludo-winner-card">
            <span className="ludo-eyebrow">GAME COMPLETE</span>
            <h2>
              {game.players.find((player) => player.id === game.winner)?.name} wins!
            </h2>
            <p>All four tokens have reached home.</p>

            <button type="button" onClick={restart}>
              Play again
            </button>

            <a href="/games/ludo">Back to game menu</a>
          </div>
        </div>
      )}
    </section>
  );
}