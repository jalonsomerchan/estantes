import { generate } from "./generator";
import { solve } from "./solver";
import { move, type Move, type Board } from "./rules";
import type { Level } from "./config";
type Position = { board: Board; path?: Move[] };
export function begin(level: Level) {
  const initial: Position = generate(level);
  return {
    level,
    initial,
    current: initial,
    history: [] as Position[],
    moves: 0,
    seconds: 0,
    hints: 0,
  };
}
export type Game = ReturnType<typeof begin>;
export function play(g: Game, m: Move) {
  const result = move(g.current.board, m);
  if (!result) return;
  const path = g.current.path;
  return {
    ...g,
    current: {
      board: result.board,
      path: path?.[0]?.join() === m.join() ? path.slice(1) : undefined,
    },
    moves: g.moves + 1,
    history: [...g.history.slice(-99), g.current],
  };
}
export function undo(g: Game) {
  return g.history.length
    ? {
        ...g,
        moves: g.moves - 1,
        current: g.history.at(-1)!,
        history: g.history.slice(0, -1),
      }
    : g;
}
export function hint(g: Game) {
  if (g.hints < 3) return (g.current.path ?? solve(g.current.board))?.[0];
}
