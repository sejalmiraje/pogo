
"use client";

import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import type { Square } from "chess.js";
import {
  getBestChessMove,
  type ChessDifficulty,
} from "@/lib/engines/chess/ai";
// @ts-expect-error CSS is handled by the app bundler; TypeScript has no CSS module declaration.
import "./ChessBoard.css";

type ChessBoardProps = {
  mode?: "solo" | "local";
  difficulty?: ChessDifficulty;
};

function cloneGame(source: Chess): Chess {
  const copy = new Chess();
  const pgn = source.pgn();

  if (pgn.trim()) {
    copy.loadPgn(pgn);
  }

  return copy;
}

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];

const pieces: Record<string, string> = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",
  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟",
};

export default function ChessBoard({
  mode = "local",
  difficulty = "easy",
}: ChessBoardProps) {
  const [game, setGame] = useState(() => new Chess());
  const [selected, setSelected] = useState<Square | null>(null);

  const [promotion, setPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  const [error, setError] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Automatically play the AI move in Solo mode.
  useEffect(() => {
    if (
      mode !== "solo" ||
      game.turn() !== "b" ||
      game.isGameOver()
    ) {
      setIsThinking(false);
      return;
    }

    setIsThinking(true);

    const timeout = window.setTimeout(() => {
      const searchGame = cloneGame(game);
      const aiMove = getBestChessMove(searchGame, difficulty);

      if (!aiMove) {
        setIsThinking(false);
        return;
      }

      const nextGame = cloneGame(game);

      nextGame.move({
        from: aiMove.from,
        to: aiMove.to,
        ...(aiMove.promotion
          ? { promotion: aiMove.promotion }
          : {}),
      });

      setGame(nextGame);
      setIsThinking(false);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [game, mode, difficulty]);

  const legalMoves = selected
    ? game.moves({ square: selected, verbose: true })
    : [];

  const targets = legalMoves.map((move) => move.to);
  const history = game.history();

  const gameOver = game.isGameOver();

  const status = isThinking
    ? "POGO is thinking..."
    : game.isCheckmate()
      ? `Checkmate! ${game.turn() === "w" ? "Black" : "White"} wins.`
      : game.isStalemate()
        ? "Draw by stalemate."
        : game.isDraw()
          ? "The game is drawn."
          : game.isCheck()
            ? `${game.turn() === "w" ? "White" : "Black"} is in check!`
            : `${game.turn() === "w" ? "White" : "Black"} to move`;

  function executeMove(
    from: Square,
    to: Square,
    promotionPiece?: "q" | "r" | "b" | "n"
  ) {
    const nextGame = cloneGame(game);

    try {
      nextGame.move({
        from,
        to,
        ...(promotionPiece ? { promotion: promotionPiece } : {}),
      });

      setGame(nextGame);
      setSelected(null);
      setPromotion(null);
      setError("");
    } catch {
      setError("That move is not legal.");
    }
  }

  function handleSquareClick(square: Square) {
    if (
      gameOver ||
      promotion ||
      isThinking ||
      (mode === "solo" && game.turn() === "b")
    ) {
      return;
    }

    setError("");

    if (selected) {
      const matchingMoves = game.moves({
        square: selected,
        verbose: true,
      }).filter((move) => move.to === square);

      if (matchingMoves.length > 0) {
        const isPromotion = matchingMoves.some(
          (move) => move.promotion
        );

        if (isPromotion) {
          setPromotion({ from: selected, to: square });
          return;
        }

        executeMove(selected, square);
        return;
      }
    }

    const piece = game.get(square);

    if (piece && piece.color === game.turn()) {
      setSelected(square);
    } else {
      setSelected(null);
    }
  }

  function undoMove() {
    if (history.length === 0 || isThinking) return;

    const nextGame = cloneGame(game);

    const movesToUndo =
      mode === "solo" ? Math.min(2, history.length) : 1;

    for (let i = 0; i < movesToUndo; i++) {
      nextGame.undo();
    }

    setGame(nextGame);
    setSelected(null);
    setPromotion(null);
    setError("");
  }

  function restartGame() {
    setGame(new Chess());
    setSelected(null);
    setPromotion(null);
    setError("");
    setIsThinking(false);
  }

  function getPiece(square: Square) {
    const piece = game.get(square);

    if (!piece) return null;

    const key = `${piece.color}${piece.type}`;

    return pieces[key];
  }

  return (
    <section className="chess-game">
      <div className="chess-game__header">
        <div>
          <span className="chess-game__eyebrow">
            POGO GAME ROOM
          </span>

          <h1>Chess</h1>

          <p>
            Every move brings a new possibility.
          </p>
        </div>

        <div className="chess-game__status">
          <span className="chess-game__status-dot" />
          {status}
        </div>
      </div>

      <div className="chess-game__layout">
        <div className="chess-board-area">
          {/* Black player / AI */}
          <div className="chess-player">
            <div className="chess-avatar chess-avatar--black">
              ♚
            </div>

            <div>
              <strong>
                {mode === "solo" ? "POGO AI" : "Black"}
              </strong>

              <span>
                {mode === "solo"
                  ? isThinking
                    ? "Thinking..."
                    : game.turn() === "b"
                      ? "Playing now"
                      : "Waiting"
                  : game.turn() === "b"
                    ? "Playing now"
                    : "Waiting"}
              </span>
            </div>
          </div>

          {/* Chessboard */}
          <div className="chess-board">
            {Array.from({ length: 8 }, (_, row) =>
              files.map((file, col) => {
                const square = `${file}${8 - row}` as Square;
                const piece = getPiece(square);

                const isLight = (row + col) % 2 === 0;
                const isSelected = selected === square;
                const isTarget = targets.includes(square);
                const isCapture = isTarget && !!piece;

                return (
                  <button
                    key={square}
                    type="button"
                    aria-label={`${square}${piece ? `, ${piece}` : ""}`}
                    className={[
                      "chess-square",
                      isLight
                        ? "chess-square--light"
                        : "chess-square--dark",
                      isSelected ? "chess-square--selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleSquareClick(square)}
                  >
                    {piece && (
                      <span
                        className={[
                          "chess-piece",
                          game.get(square)?.color === "w"
                            ? "chess-piece--white"
                            : "chess-piece--black",
                        ].join(" ")}
                      >
                        {piece}
                      </span>
                    )}

                    {isTarget && (
                      <span
                        className={
                          isCapture
                            ? "chess-capture-ring"
                            : "chess-move-dot"
                        }
                      />
                    )}

                    {col === 0 && (
                      <span className="chess-coordinate chess-coordinate--rank">
                        {8 - row}
                      </span>
                    )}

                    {row === 7 && (
                      <span className="chess-coordinate chess-coordinate--file">
                        {file}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* White player / Human */}
          <div className="chess-player">
            <div className="chess-avatar chess-avatar--white">
              ♔
            </div>

            <div>
              <strong>
                {mode === "solo" ? "You" : "White"}
              </strong>

              <span>
                {mode === "solo"
                  ? game.turn() === "w" && !gameOver
                    ? "Your turn"
                    : "Waiting"
                  : game.turn() === "w"
                    ? "Playing now"
                    : "Waiting"}
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="chess-sidebar">
          <div className="chess-panel">
            <h2>Game controls</h2>

            <button
              className="chess-control chess-control--primary"
              onClick={restartGame}
            >
              New game
            </button>

            <button
              className="chess-control"
              onClick={undoMove}
              disabled={history.length === 0 || isThinking}
            >
              Undo move
            </button>
          </div>

          {/* Move history */}
          <div className="chess-panel">
            <h2>Move history</h2>

            {history.length === 0 ? (
              <p className="chess-empty">
                Your moves will appear here.
              </p>
            ) : (
              <div className="chess-history">
                {Array.from(
                  { length: Math.ceil(history.length / 2) },
                  (_, index) => (
                    <div
                      className="chess-history__row"
                      key={index}
                    >
                      <span>{index + 1}.</span>

                      <strong>{history[index * 2]}</strong>

                      <strong>
                        {history[index * 2 + 1] ?? "—"}
                      </strong>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Pawn promotion */}
          {promotion && (
            <div className="chess-panel">
              <h2>Promote your pawn</h2>

              <div className="chess-promotion">
                {(["q", "r", "b", "n"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() =>
                      executeMove(
                        promotion.from,
                        promotion.to,
                        type
                      )
                    }
                    aria-label={`Promote to ${type}`}
                  >
                    {pieces[`${game.turn()}${type}`]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="chess-error" role="alert">
              {error}
            </p>
          )}

          {/* Game result */}
          {gameOver && (
            <div className="chess-result">
              <strong>Game finished</strong>

              <p>{status}</p>

              <button
                className="chess-control chess-control--primary"
                onClick={restartGame}
              >
                Play again
              </button>
            </div>
          )}

          <p className="chess-note">
            Select one of your pieces to see its legal moves.
          </p>
        </aside>
      </div>
    </section>
  );
}
