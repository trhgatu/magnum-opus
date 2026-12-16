import { describe, expect, it } from "vitest";
import {
  floweringShoot,
  meadowBlade,
  species,
  turfSpray,
} from "./garden-wildflowers";

describe("garden ground cover", () => {
  it("fits three rooted short blades into half the previous triangle budget", () => {
    const spray = turfSpray();
    const positions = spray.getAttribute("position");
    expect(positions.count).toBe(9);
    for (let i = 0; i < positions.count; i += 3) {
      expect(positions.getY(i)).toBe(0);
      expect(positions.getY(i + 1)).toBe(0);
      expect(positions.getY(i + 2)).toBeGreaterThan(0);
    }
    expect(spray.getAttribute("color").count).toBe(positions.count);
    spray.dispose();
  });
  it("keeps detailed and simplified flowers rooted with their heads at the same height", () => {
    for (const kind of species) {
      const close = floweringShoot(kind, true);
      const far = floweringShoot(kind, false);
      for (const g of [close, far]) {
        g.computeBoundingBox();
        expect(g.boundingBox!.min.y).toBe(0);
        expect(g.boundingBox!.max.y).toBeGreaterThan(1);
        expect(g.getAttribute("position").count).toBe(
          g.getAttribute("color").count,
        );
        for (const attr of Object.values(g.attributes))
          expect(attr.array.every(Number.isFinite)).toBe(true);
        expect(
          g
            .getIndex()!
            .array.every((i) => i < g.getAttribute("position").count),
        ).toBe(true);
      }
      expect(close.boundingBox!.max.y).toBeCloseTo(far.boundingBox!.max.y, 1);
      expect(far.getIndex()!.count).toBeLessThan(close.getIndex()!.count);
      close.dispose();
      far.dispose();
    }
  });
  it.each([false, true])(
    "shades the base and folds the midrib (broad %s)",
    (broad) => {
      const blade = meadowBlade(true, broad);
      const p = blade.getAttribute("position"),
        color = blade.getAttribute("color");
      const mid = Math.floor(p.count / 2);
      expect(p.getY(0)).toBe(0);
      expect(color.getY(0)).toBeLessThan(color.getY(p.count - 1));
      expect(p.getZ(mid)).toBeGreaterThan(
        (p.getZ(mid - 1) + p.getZ(mid + 1)) / 2,
      );
      for (const attr of Object.values(blade.attributes))
        expect(attr.array.every(Number.isFinite)).toBe(true);
      blade.dispose();
    },
  );
});
