
import { Chess } from "chess.js";

import type {
  ChessGameState,
  ChessMove,
  ChessGameStatus,
} from "./types";

export function createChessGame(): Chess {
  return new Chess();
}

export function getChessStatus(
  game: Chess
): ChessGameStatus {
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const isDraw = game.isDraw();
  const isStalemate = game.isStalemate();

  let message = "Game in progress";

  if (isCheckmate) {
    message = `Checkmate! ${
      game.turn() === "w" ? "Black" : "White"
    } wins.`;
  } else if (isStalemate) {
    message = "Draw by stalemate.";
  } else if (game.isThreefoldRepetition()) {
    message = "Draw by threefold repetition.";
  } else if (game.isInsufficientMaterial()) {
    message = "Draw by insufficient material.";
  } else if (isDraw) {
    message = "The game is drawn.";
  } else if (isCheck) {
    message = "Check!";
  } else {
    message = `${
      game.turn() === "w" ? "White" : "Black"
    } to move.`;
  }

  return {
    isGameOver: game.isGameOver(),
    isCheck,
    isCheckmate,
    isDraw,
    isStalemate,
    isThreefoldRepetition:
      game.isThreefoldRepetition(),
    isInsufficientMaterial:
      game.isInsufficientMaterial(),
    message,
  };
}

export function makeChessMove(
  game: Chess,
  move: ChessMove
) {
  try {
    const result = game.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });

    return result;
  } catch {
    return null;
  }
}

export function getLegalChessMoves(game: Chess) {
  return game.moves({ verbose: true });
}

export function undoChessMove(game: Chess) {
  return game.undo();
}

export function getChessGameState(
  game: Chess
): ChessGameState {
  return {
    fen: game.fen(),
    turn: game.turn(),
    history: game.history(),
    status: getChessStatus(game),
  };
}

export function loadChessGame(fen: string) {
  return new Chess(fen);
}
