import { levels, catalogSize, type Level } from "./config";
import { solve } from "./solver";
export function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function generate(level: Level) {
  const { size, types, gaps, depth } = levels[level];
  for (;;) {
    const ids = shuffle(Array.from({ length: catalogSize }, (_, i) => i)).slice(
      0,
      types,
    );
    const pool = shuffle(ids.flatMap((n) => [n, n, n]));
    const hidden = Array.from({ length: types - size + gaps / 3 }, () =>
      pool.splice(0, 3),
    );
    const rows = Array.from({ length: size }, (_, i) => [
      shuffle([...pool.splice(0, i < gaps ? 2 : 3), ...(i < gaps ? [-1] : [])]),
    ]);
    for (let i = 0; i < hidden.length; i++)
      rows[Math.floor(i / (depth - 1))].push(hidden[i]);
    if (rows.some((s) => s.some((r) => new Set(r).size === 1))) continue;
    const board = shuffle(rows);
    const path = solve(board, 180);
    if (path && path.length >= types * 1.6) return { board, path };
  }
}
