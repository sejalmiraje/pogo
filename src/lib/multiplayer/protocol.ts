/**
 * Initial event contract. Implement server handlers with authentication,
 * room membership checks, schema validation, rate limits and authoritative
 * engine execution before enabling online play.
 */
export type ClientGameEvent =
  | { type: "room:create"; gameId: string }
  | { type: "room:join"; roomCode: string }
  | { type: "game:move"; roomId: string; move: unknown; expectedVersion: number }
  | { type: "game:rematch"; roomId: string };

export type ServerGameEvent =
  | { type: "room:created"; roomId: string; roomCode: string }
  | { type: "room:joined"; roomId: string; players: string[] }
  | { type: "game:state"; roomId: string; version: number; state: unknown }
  | { type: "game:error"; code: string; message: string };
