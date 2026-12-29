/**
 * Shared contract for every game engine.
 * Engines own rules and state transitions; UI components only render state
 * and send player intents. Never trust a browser client to validate online moves.
 */
export type PlayerId = string;
export type GameStatus = "waiting" | "active" | "finished";

export interface GameEngine<State, Move, Result = unknown> {
  readonly gameId: string;
  createInitialState(playerIds: PlayerId[], options?: Record<string, unknown>): State;
  getLegalMoves(state: State, playerId: PlayerId): Move[];
  applyMove(state: State, playerId: PlayerId, move: Move): State;
  getStatus(state: State): GameStatus;
  getResult?(state: State): Result | null;
}
