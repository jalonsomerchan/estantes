type Box = { left: number; top: number; right: number; bottom: number };
export type DropRack = { box: Box; slots: Box[] };
export type Point = { x: number; y: number };

function distance(p: Point, b: Box) {
  return Math.hypot(
    Math.max(b.left - p.x, 0, p.x - b.right),
    Math.max(b.top - p.y, 0, p.y - b.bottom),
  );
}

// Choose the intended shelf before looking at availability. In particular,
// dropping directly over a product never silently redirects to another gap.
export function dropSlot(
  p: Point,
  source: number,
  racks: DropRack[],
  cells: number[],
) {
  const ranked = racks
    .map(({ box }, i) => ({ i, dist: distance(p, box) }))
    .sort((a, b) => a.dist - b.dist);
  const nearest = ranked[0];
  if (!nearest) return;
  const rack = racks[nearest.i];
  const width = (rack.box.right - rack.box.left) / 3;
  const tolerance = Math.min(12, width * 0.22);
  if (nearest.dist > tolerance) return;
  // Do not guess in the middle of the gutter between two racks.
  if (ranked[1] && ranked[1].dist - nearest.dist < 2) return;
  if (nearest.i === Math.floor(source / 3)) return;
  const slots = rack.slots
    .map((b, i) => ({ i, dist: Math.abs(p.x - (b.left + b.right) / 2) }))
    .sort((a, b) => a.dist - b.dist);
  const slot = slots[0];
  if (!slot || (slots[1] && slots[1].dist - slot.dist < 1)) return;
  const index = nearest.i * 3 + slot.i;
  return cells[index] === -1 ? index : undefined;
}
