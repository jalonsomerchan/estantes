import { it, expect } from "vitest";
import { levels, type Level } from "./config";
import { begin, play, undo, hint } from "./history";
import { move, count, won } from "./rules";
import { blocked, solve } from "./solver";
it("respeta huecos y profundidad y elimina tríos", () => {
  const b = [
    [
      [2, -1, -1],
      [1, 1, 2],
    ],
    [
      [2, 2, -1],
      [3, 4, 5],
    ],
  ];
  expect(move(b, [0, 1])).toBeUndefined();
  expect(move(b, [0, 3])).toBeUndefined();
  expect(move(b, [1, 5])).toBeUndefined();
  expect(move(b, [0, 5])).toEqual({
    match: true,
    board: [[[1, 1, 2]], [[3, 4, 5]]],
  });
});
for (const level of Object.keys(levels) as Level[])
  it(
    level,
    () => {
      for (let i = 0; i < 100; i++) {
        let g = begin(level);
        const { types, size, depth } = levels[level],
          b = g.current.board;
        expect(b.length).toBe(size);
        expect(Math.max(...b.map((s) => s.length))).toBe(depth);
        expect(count(b)).toBe(types * 3);
        expect(new Set(b.flat(2)).size).toBe(types + 1);
        const first = hint(g)!;
        expect(undo(play(g, first)!)).toEqual(g);
        expect(hint({ ...g, hints: 3 })).toBeUndefined();
        expect(solve(b)?.length).toBeGreaterThan(0);
        for (const m of g.current.path!) {
          expect(blocked(g.current.board)).toBe(false);
          g = play(g, m)!;
        }
        expect(won(g.current.board)).toBe(true);
      }
    },
    15000,
  );
it("reconoce un bloqueo con huecos y sin tríos accesibles", () => {
  expect(
    blocked([
      [
        [1, 2, -1],
        [1, 2, 3],
      ],
      [[1, 3, -1]],
      [[2, 3, -1]],
    ]),
  ).toBe(true);
});
it("recalcula la pista al abandonar la ruta inicial", () => {
  const g = begin("Fácil");
  const board = [[[0, 1, -1]], [[0, 1, -1]], [[0, 1, -1]]];
  const m = hint({ ...g, current: { board } })!;
  const after = move(board, m)!.board;
  const path = solve(after)!;
  expect(won(path.reduce((b, step) => move(b, step)!.board, after))).toBe(true);
});
