export type PlayerId = "red" | "green" | "yellow" | "blue";

export type GameMode = "solo" | "local";

export type TokenStatus = "yard" | "track" | "home" | "finished";

export interface LudoToken {
  id: string;
  playerId: PlayerId;
  tokenNumber: number;
  progress: number;
}

export interface LudoPlayer {
  id: PlayerId;
  name: string;
  color: string;
  startIndex: number;
  isAI: boolean;
  tokens: LudoToken[];
}

export interface LudoGameState {
  mode: GameMode;
  players: LudoPlayer[];
  currentPlayerIndex: number;
  diceValue: number | null;
  consecutiveSixes: number;
  winner: PlayerId | null;
  isGameOver: boolean;
  moveHistory: string[];
  message: string;
}

export interface LegalMove {
  tokenId: string;
  fromProgress: number;
  toProgress: number;
  captures: string[];
  finishes: boolean;
}

export interface MoveResult {
  state: LudoGameState;
  captured: string[];
  finished: boolean;
  extraTurn: boolean;
}