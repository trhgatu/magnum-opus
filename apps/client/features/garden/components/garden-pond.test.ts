import { describe, expect, it } from "vitest";
import { bank, pondSite, touchesPond } from "./garden-pond";
describe("garden pond", () => {
  it("moves away from occupied sites and omits water in crowded gardens", () => {
    const first = pondSite([])!;
    const blocker = { ...first, radius: 100 };
    const next = pondSite([blocker])!;
    expect(next).not.toEqual(first);
    expect(touchesPond(next, blocker)).toBe(false);
    expect(pondSite([{ x: 0, z: 0, radius: 1100 }])).toBeNull();
  });
  it("reserves the full irregular shore within the flat clearing", () => {
    const site = pondSite([])!;
    for (let i = 0; i < 96; i++) {
      const a = (i * Math.PI) / 48,
        r = bank(a) * site.radius;
      const x = site.x + Math.cos(a) * r,
        z = site.z + 0.69 * Math.sin(a) * r;
      expect(Math.hypot(x, z)).toBeLessThan(800);
      expect(touchesPond(site, { x, z, radius: 0 })).toBe(true);
      expect(bank(a)).toBeGreaterThan(0.7);
    }
    expect(bank(Math.PI * 2)).toBeCloseTo(bank(0));
  });
});
