# POGO — Game Playground starter

A Next.js + TypeScript foundation for a whimsical board-game platform.

## Requirements
- Node.js 20.9+ (LTS recommended)
- VS Code
- Git (recommended)

## Run locally
1. Install Node.js LTS from https://nodejs.org/
2. Restart VS Code after installation.
3. Open this folder in VS Code.
4. Open Terminal → New Terminal.
5. Run:

   npm install
   npm run dev

6. Open http://localhost:3000

## Current implementation
- Responsive whimsical homepage
- Game collection page
- Dynamic detail pages for the planned games
- Lobby, leaderboard and guest profile placeholders
- Central game registry
- Shared game-engine contract
- Initial multiplayer event contract

## Not implemented yet
The current scaffold is a website foundation, not a finished playable platform. No game rules, authentication, database, online rooms or leaderboard persistence are active yet.

## Planned architecture
- Frontend: Next.js App Router + React + TypeScript
- UI motion: Framer Motion
- Client state: Zustand (only where shared client state is needed)
- Game rules: isolated deterministic TypeScript engines
- Chess rules: chess.js
- Online realtime: Socket.IO server
- API: Next.js route handlers or a separate Node service
- Database: PostgreSQL + Prisma
- Validation: Zod
- Testing: Vitest for engines; Playwright for end-to-end flows

## Build sequence
1. Foundation and design system (current)
2. Chess engine + local two-player chess
3. Ludo engine + local pass-and-play
4. Snakes & Ladders engine + local pass-and-play
5. Remaining single-player and local games
6. Accounts, profiles and database
7. Authoritative online rooms with Socket.IO
8. Match history, achievements and leaderboards
9. Accessibility, mobile QA, security review and deployment

## Important multiplayer rule
The server must own the authoritative game state. Clients submit move intents with a state version; the server validates the move using the game's engine, applies it, increments the version and broadcasts the new state. This prevents clients from simply declaring themselves winners or changing board state.
