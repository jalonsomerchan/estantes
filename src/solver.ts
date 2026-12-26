import { front, move, shelf, type Board, type Move } from "./rules";
// Search only sequences which reveal a row or eliminate a product.
// A failed search is inconclusive. Every returned path uses actual legal moves.
export function solve(start: Board, budget = 1500): Move[] | undefined {
  const seen = new Set<string>();
  function search(b: Board): Move[] | undefined {
    if (--budget < 0) return;
    const f = front(b);
    if (f.every((v) => v < 0)) return [];
    if (!f.includes(-1)) return;
    const key = b
      .map((s) => s[0].slice().sort().join(",") + "/" + s.length)
      .join("|");
    if (seen.has(key)) return;
    seen.add(key);
    const complete = [...new Set(f)].filter(
      (p) => p >= 0 && f.filter((v) => v === p).length === 3,
    );
    const tasks = complete
      .flatMap((p) =>
        b
          .map(([r], i) => ({ p, i, n: r.filter((v) => v === p).length }))
          .filter((t) => t.n),
      )
      .sort((a, c) => c.n - a.n);
    for (const { p, i } of [
      ...tasks,
      ...b.flatMap((s, i) => (s.length > 1 ? [{ p: -1, i }] : [])),
    ]) {
      if (budget <= 0) return;
      let state = b;
      const path: Move[] = [];
      const transfer = (a: number, d: number) => {
        const result = move(state, [a, d]);
        if (!result) return false;
        state = result.board;
        path.push([a, d]);
        return true;
      };
      const clear = f.flatMap((v, k) =>
        shelf(k) === i && v >= 0 && v !== p ? [k] : [],
      );
      if (
        !clear.every((a) => {
          const cells = front(state);
          const free = cells.flatMap((v, d) =>
            v < 0 && shelf(d) !== i ? [d] : [],
          );
          const d =
            free.find((d) => state[shelf(d)][0].includes(cells[a])) ?? free[0];
          return d !== undefined && transfer(a, d);
        })
      )
        continue;
      if (
        p >= 0 &&
        !f
          .flatMap((v, k) => (v === p && shelf(k) !== i ? [k] : []))
          .every((a) => transfer(a, i * 3 + state[i][0].indexOf(-1)))
      )
        continue;
      const rest = search(state);
      if (rest) return [...path, ...rest];
    }
  }
  return search(start);
}

// Optimistic reachability test. Revealing a row costs three gaps and each
// available triple returns three. Ignore placement constraints so that a
// negative result proves a deadlock, even when spare gaps remain.
export function blocked(board: Board) {
  const cells = front(board);
  const gaps = cells.filter((v) => v < 0).length;
  if (!gaps) return true;
  const pending = board.filter((s) => s.length > 1);
  if (!pending.length) return false;
  const visited = new Set<string>();
  function possible(depths: number[]): boolean {
    const key = depths.join(",");
    if (visited.has(key)) return false;
    visited.add(key);
    const revealed = pending.flatMap((s, i) => s.slice(1, 1 + depths[i]));
    const pool = cells.concat(revealed.flat());
    const counts = new Map<number, number>();
    for (const p of pool) if (p >= 0) counts.set(p, (counts.get(p) ?? 0) + 1);
    const triples = [...counts.values()].filter((n) => n === 3).length;
    const available = gaps + 3 * (triples - revealed.length);
    if (available <= 3) return false;
    return (
      pending.every((s, i) => depths[i] === s.length - 1) ||
      pending.some((s, i) => {
        if (depths[i] >= s.length - 1) return false;
        const next = depths.slice();
        next[i]++;
        return possible(next);
      })
    );
  }
  return !possible(pending.map(() => 0));
}
