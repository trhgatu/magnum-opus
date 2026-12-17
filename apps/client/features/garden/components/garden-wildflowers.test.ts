import { Triangle } from "three";
import { describe, expect, it } from "vitest";
import {
  floweringShoot,
  meadowBlade,
  species,
  turfSpray,
} from "./garden-wildflowers";

describe("garden ground cover", () => {
  it.each([false, true])(
    "avoids collapsed triangles within the flower budget (detail %s)",
    (detail) => {
      const triangle = new Triangle();
      for (const kind of species) {
        const flower = floweringShoot(kind, detail);
        const positions = flower.getAttribute("position");
        const indices = flower.getIndex()!;
        // Original stalks, leaves, three domes and nine close-up florets.
        const budget = detail ? 608 + 20 * kind.petals : 168 + 6 * kind.petals;
        expect(indices.count / 3).toBeLessThanOrEqual(budget);
        let smallest = Infinity;
        for (let i = 0; i < indices.count; i += 3) {
          triangle.a.fromBufferAttribute(positions, indices.getX(i));
          triangle.b.fromBufferAttribute(positions, indices.getX(i + 1));
          triangle.c.fromBufferAttribute(positions, indices.getX(i + 2));
          smallest = Math.min(smallest, triangle.getArea());
        }
        expect(smallest).toBeGreaterThan(1e-10);
        flower.dispose();
      }
    },
  );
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
        const uv = g.getAttribute("uv");
        expect(uv.count).toBe(g.getAttribute("position").count);
        const tips = Array.from({ length: uv.count }, (_, i) =>
          uv.getY(i),
        ).filter((t) => t === 1);
        expect(tips).toHaveLength(kind.petals * (g === close ? 3 : 2));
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
      const uv = blade.getAttribute("uv");
      expect(uv.getX(mid)).toBe(0.5);
      expect(uv.getY(0)).toBe(0);
      expect(uv.getY(p.count - 1)).toBe(1);
      expect(p.getY(0)).toBe(0);
      expect(p.getY(p.count - 2)).toBeLessThan(p.getY(p.count - 5));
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
