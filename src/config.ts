export const levels = {
  Fácil: { size: 6, depth: 1, types: 5, gaps: 3 },
  Normal: { size: 9, depth: 2, types: 10, gaps: 6 },
  Difícil: { size: 12, depth: 3, types: 16, gaps: 6 },
};
export type Level = keyof typeof levels;
export const catalogSize = 64;
