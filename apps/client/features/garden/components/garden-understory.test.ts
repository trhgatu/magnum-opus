import { describe, it, expect } from "vitest";
import {
  understory,
  clearance,
  weatheredRock,
  shrubCrown,
} from "./garden-understory";
function randomSource() {
  let state = 47;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
describe("garden understory", () => {
  it("leaves a gap between every rock and shrub and clears the path", () => {
    const path = [
      { x: -720, z: 30, radius: 32 },
      { x: 600, z: 40, radius: 32 },
    ];
    const items = understory(randomSource(), path);
    expect(new Set(items.map((o) => o.kind))).toEqual(
      new Set(["rock", "shrub"]),
    );
    for (const [i, o] of items.entries()) {
      const gap = (p: (typeof path)[number]) =>
        Math.hypot(p.x - o.x, p.z - o.z) - o.radius - p.radius;
      expect(items.slice(0, i).every((p) => gap(p) >= clearance)).toBe(true);
      expect(path.every((p) => gap(p) >= 84)).toBe(true);
    }
    expect(understory(randomSource(), path)).toEqual(items);
  });
  it("keeps the mesh inside its reserved radius even in a gust", () => {
    const desktop = shrubCrown(randomSource(), false);
    const mobile = shrubCrown(randomSource(), true);
    const rock = weatheredRock();
    expect(mobile.getAttribute("position").count).toBeLessThan(
      desktop.getAttribute("position").count,
    );
    for (const mesh of [desktop, mobile, rock]) {
      const pos = mesh.getAttribute("position");
      let extent = 0;
      for (let i = 0; i < pos.count; i++) {
        const sway = mesh === rock ? 0 : pos.getY(i) * 0.046 * 1.33;
        extent = Math.max(
          extent,
          Math.hypot(Math.abs(pos.getX(i)) + sway, pos.getZ(i)),
        );
      }
      expect(extent).toBeLessThanOrEqual(1);
      mesh.dispose();
    }
  });
});
