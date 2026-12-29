# Game engine rules

Create one isolated engine per game. Each engine must:
1. Define a serializable state shape.
2. Validate player identity and turn order.
3. Generate legal moves from the current state.
4. Apply a legal move immutably.
5. Detect terminal states and winners/draws.
6. Include unit tests for normal, edge and invalid cases.

Suggested modules:
- chess/: use a tested chess rules library (e.g. chess.js) for legal move generation, castling, en passant, promotion, check and draw rules. Do not reimplement chess legality casually.
- ludo/: deterministic dice input, token path, safe squares, captures, home entry and exact-finish rules.
- snakes-and-ladders/: board configuration, dice, snake/ladder transitions and finish rule.
- tic-tac-toe/: 3x3 state, turn validation and win/draw detection.
- connect-four/: gravity-based placement, four-in-a-row and draw detection.
- minesweeper/: board generation, first-click safety, flood reveal and flag state.
- memory-match/: card-pair state, turn/attempt tracking and match resolution.
- sudoku/: puzzle validation, candidate checking and completion validation.

For multiplayer, the server calls the engine. Clients send move intents; they never submit authoritative state.
