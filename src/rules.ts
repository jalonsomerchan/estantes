// Each shelf retains an empty front row when exhausted. -1 is a gap.
export type Board = number[][][];
export type Move = [number, number];
export const front = (b: Board) => b.flatMap((s) => s[0]);
export const count = (b: Board) => b.flat(2).filter((n) => n >= 0).length;
export const won = (b: Board) => count(b) === 0;
export const shelf = (i: number) => Math.floor(i / 3);
export function move(b: Board, [a, d]: Move) {
  const i = shelf(a),
    j = shelf(d),
    p = b[i]?.[0][a % 3];
  if (i === j || p == null || p < 0 || b[j]?.[0][d % 3] !== -1) return;
  const next = b.slice();
  for (const k of [i, j]) next[k] = [b[k][0].slice(), ...b[k].slice(1)];
  next[i][0][a % 3] = -1;
  next[j][0][d % 3] = p;
  const match = next[j][0].every((v) => v === p);
  if (match) next[j][0].fill(-1);
  for (const k of [i, j])
    if (next[k].length > 1 && next[k][0].every((v) => v < 0)) next[k].shift();
  return { board: next, match };
}
