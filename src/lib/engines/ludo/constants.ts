import type { PlayerId } from "./types";

export const TRACK_LENGTH = 52;

export const HOME_LANE_LENGTH = 6;

export const FINISH_PROGRESS = 58;

export const TOKENS_PER_PLAYER = 4;

export const DICE_MIN = 1;
export const DICE_MAX = 6;

export const PLAYER_ORDER: PlayerId[] = [
  "red",
  "green",
  "yellow",
  "blue",
];

export const PLAYER_CONFIG = {
  red: {
    name: "Red",
    color: "#EF5350",
    startIndex: 0,
  },
  green: {
    name: "Green",
    color: "#43A875",
    startIndex: 13,
  },
  yellow: {
    name: "Yellow",
    color: "#E8B83F",
    startIndex: 26,
  },
  blue: {
    name: "Blue",
    color: "#5799E8",
    startIndex: 39,
  },
} satisfies Record<
  PlayerId,
  {
    name: string;
    color: string;
    startIndex: number;
  }
>;

// Standard-style safe squares.
// Every player's starting square is safe.
export const SAFE_SQUARES = new Set([
  0, 8,
  13, 21,
  26, 34,
  39, 47,
]);

export const THREE_SIXES_LIMIT = 3;