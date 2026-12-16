import { describe, expect, it } from "vitest";
import {
  fallenDebris,
  fern,
  mushroom,
  pavingStone,
  mossTile,
} from "./garden-floor";

describe("garden floor", () => {
  it("blends green moss and warm soil while preserving the terrain random stream", () => {
    let calls = 0;
    const pixels = mossTile(() => (++calls % 128) / 128);
    expect(calls).toBe(128 * 128);
    expect(pixels.length).toBe(128 * 128 * 4);
    const soil = 4 * 12,
      moss = 4 * 105;
    expect(pixels[soil]).toBeGreaterThan(pixels[soil + 1]!);
    expect(pixels[moss + 1]).toBeGreaterThan(pixels[moss]!);
    expect(pixels.every((value, i) => i % 4 !== 3 || value === 255)).toBe(true);
  });
  it("keeps leaf litter away from the path and within the canopy", () => {
    const tree = { x: 20, z: 8, radius: 28 };
    const full = fallenDebris(tree, [], 26);
    expect(full).toHaveLength(26);
    expect(full.filter((o) => o.twig)).toHaveLength(3);
    expect(fallenDebris(tree, [], 12)).toEqual(full.slice(0, 12));
    const step = { x: full[0]!.x, z: full[0]!.z, radius: 32 };
    const visible = fallenDebris(tree, [step], 26);
    expect(visible.length).toBeLessThan(full.length);
    expect(visible.length).toBeGreaterThan(0);
    for (const { x, z } of visible) {
      expect(Math.hypot(x - step.x, z - step.z)).toBeGreaterThanOrEqual(41);
      expect(Math.hypot(x - tree.x, z - tree.z)).toBeLessThan(80);
    }
  });
  it("generates finite plant and stone geometry with matching colors", () => {
    for (const g of [fern(), mushroom(), pavingStone()]) {
      const count = g.getAttribute("position").count;
      expect(count).toBeGreaterThan(0);
      expect(g.getAttribute("color").count).toBe(count);
      for (const attr of Object.values(g.attributes))
        expect(attr.array.every(Number.isFinite)).toBe(true);
      g.dispose();
    }
  });
});
