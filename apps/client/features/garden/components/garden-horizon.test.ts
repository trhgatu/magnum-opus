import { describe, expect, it } from "vitest";
import { ridge, forestCrown } from "./garden-horizon";

describe("garden horizon", () => {
  it.each([true, false])(
    "closes both mountain loops beyond the meadow (compact %s)",
    (compact) => {
      for (const far of [false, true]) {
        const geometry = ridge(far, compact, () => 0.5);
        const p = geometry.getAttribute("position");
        const index = geometry.getIndex()!;
        const first = p.getX(0);
        expect(first).toBeGreaterThan(1300);
        expect(index.array.slice(-6)).toContain(compact ? 9 : 16);
        expect(index.array.every((i) => i < p.count)).toBe(true);
        expect(geometry.getAttribute("color").count).toBe(p.count);
        for (const attr of Object.values(geometry.attributes))
          expect(attr.array.every(Number.isFinite)).toBe(true);
        geometry.dispose();
      }
    },
  );
  it("reduces triangles for small screens without shifting the foreground random sequence", () => {
    let calls = 0;
    const random = () => {
      calls++;
      return 0.5;
    };
    const full = ridge(false, false, random);
    const consumed = calls;
    const small = ridge(false, true, random);
    expect(calls - consumed).toBe(consumed);
    expect(small.getIndex()!.count).toBeLessThan(full.getIndex()!.count);
    full.dispose();
    small.dispose();
  });
  it("keeps the forest anchored when viewed from either axis", () => {
    const crown = forestCrown();
    crown.computeBoundingBox();
    expect(crown.boundingBox!.min.toArray()).toEqual([-0.5, 0, -0.5]);
    expect(crown.boundingBox!.max.toArray()).toEqual([0.5, 1, 0.5]);
    crown.dispose();
  });
});
