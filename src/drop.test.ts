import { it, expect } from "vitest";
import { dropSlot, type DropRack } from "./drop";
function rack(x: number, y: number): DropRack {
  return {
    box: { left: x, top: y, right: x + 90, bottom: y + 80 },
    slots: Array.from({ length: 3 }, (_, i) => ({
      left: x + i * 30 + 2,
      top: y + 4,
      right: x + (i + 1) * 30 - 2,
      bottom: y + 70,
    })),
  };
}
const racks = [rack(0, 0), rack(100, 0), rack(0, 90)];
const cells = [5, -1, -1, 4, -1, 6, -1, -1, -1];
it("accepts the full rack height and a small border tolerance", () => {
  expect(dropSlot({ x: 145, y: 77 }, 0, racks, cells)).toBe(4);
  expect(dropSlot({ x: 145, y: 84 }, 0, racks, cells)).toBe(4);
  expect(dropSlot({ x: 145, y: 95 }, 0, racks, cells)).toBeUndefined();
});
it("never redirects an occupied slot into an adjacent gap", () => {
  expect(dropSlot({ x: 115, y: 40 }, 0, racks, cells)).toBeUndefined();
  expect(dropSlot({ x: 130, y: 40 }, 0, racks, cells)).toBeUndefined();
  expect(dropSlot({ x: 174, y: 79 }, 0, racks, cells)).toBeUndefined();
  expect(dropSlot({ x: 45, y: 40 }, 0, racks, cells)).toBeUndefined();
});
it("rejects ambiguous gutters and snaps only to the uniquely nearest rack", () => {
  expect(dropSlot({ x: 15, y: 85 }, 3, racks, cells)).toBeUndefined();
  expect(dropSlot({ x: 15, y: 88 }, 3, racks, cells)).toBe(6);
  expect(dropSlot({ x: 95, y: 45 }, 0, racks, cells)).toBeUndefined();
  expect(dropSlot({ x: 99, y: 45 }, 0, racks, cells)).toBeUndefined();
});
