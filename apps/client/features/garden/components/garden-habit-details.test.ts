import { describe, expect, it } from "vitest";
import { BED_SPACING } from "../lib/garden-layout";
import {
  bedRadius,
  lanternPulse,
  weedPatch,
  vinePath,
  scarRidge,
  seedlingLeaves,
} from "./garden-habit-details";

describe("habit details", () => {
  it("joins adjacent members without filling a missing grid cell", () => {
    for (let i = 0; i < 64; i++) {
      const radius = bedRadius(80, -160, (i * Math.PI) / 32);
      expect(radius).toBeGreaterThan(BED_SPACING / 2);
      expect(radius).toBeLessThan(BED_SPACING);
    }
  });
  it("keeps weeds anchored around the trunk while adding taller blades at each level", () => {
    const fixed = () => 0.5;
    expect(weedPatch(0, fixed)).toEqual([]);
    for (let level = 1; level <= 5; level++) {
      const patch = weedPatch(level, fixed);
      expect(patch.length).toBe(140 + 80 * level);
      expect(patch.every(({ x, z }) => Math.hypot(x, z) < 95)).toBe(true);
      const quadrants = new Set(
        patch.map(({ x, z }) => [Math.sign(x), Math.sign(z)].join(",")),
      );
      expect(quadrants.size).toBe(4);
      const previous = weedPatch(level - 1, fixed);
      expect(
        previous.every(
          (blade, i) =>
            blade.x === patch[i]!.x &&
            blade.z === patch[i]!.z &&
            blade.height < patch[i]!.height,
        ),
      ).toBe(true);
      const vine = vinePath(level, 10, 0);
      expect(vine.getPoint(1).y).toBeGreaterThan(vine.getPoint(0).y);
    }
  });
  it("returns lit paper to its baseline at both ends of the breeze", () => {
    for (const offset of [0, 11, 36]) {
      expect(lanternPulse(0, offset)).toBe(1);
      expect(lanternPulse(1, offset)).toBeCloseTo(1);
      for (let i = 0; i <= 100; i++)
        expect(Math.abs(lanternPulse(i / 100, offset) - 1)).toBeLessThan(0.066);
    }
  });
  it("anchors the opening leaves on the stem", () => {
    const leaves = seedlingLeaves();
    expect(leaves.getAttribute("uv").count).toBe(
      leaves.getAttribute("position").count,
    );
    leaves.computeBoundingBox();
    expect(leaves.boundingBox!.min.x).toBe(-1);
    expect(leaves.boundingBox!.max.x).toBe(1);
    expect(leaves.boundingBox!.min.y).toBe(0);
    leaves.dispose();
  });
  it("keeps scar geometry finite", () => {
    const g = scarRidge();
    for (const attr of Object.values(g.attributes))
      expect(attr.array.every(Number.isFinite)).toBe(true);
    g.dispose();
  });
});
