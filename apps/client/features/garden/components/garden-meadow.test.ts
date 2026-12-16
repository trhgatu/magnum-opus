import { describe, it, expect } from "vitest";
import { sampleMeadow, maxTufts, tuftRadius } from "./garden-meadow";
function randomSource() {
  let state = 11;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
describe("decorative grass", () => {
  it("fills gaps without overlapping existing clumps or path stones", () => {
    const obstacles = [{ x: 0, z: 0, radius: 45 }];
    const occupied = [...obstacles, ...sampleMeadow(randomSource(), obstacles)];
    const turf = sampleMeadow(randomSource(), occupied, "turf");
    expect(turf.length).toBeGreaterThan(0);
    expect(
      turf.every((t) =>
        occupied.every(
          (o) =>
            (t.x - o.x) ** 2 + (t.z - o.z) ** 2 >= (t.radius + o.radius) ** 2,
        ),
      ),
    ).toBe(true);
  });
  it("keeps adjacent tufts apart across cell boundaries and clears rocks and steps", () => {
    const obstacles = [
      { x: -32, z: 31, radius: 100 },
      { x: 64, z: 64, radius: 32 },
    ];
    const tufts = sampleMeadow(randomSource(), obstacles);
    expect(tufts.length).toBeGreaterThan(500);
    expect(tufts.length).toBeLessThanOrEqual(maxTufts);
    for (const [i, t] of tufts.entries()) {
      expect(
        obstacles.some(
          (o) =>
            (t.x - o.x) ** 2 + (t.z - o.z) ** 2 < (o.radius + tuftRadius) ** 2,
        ),
      ).toBe(false);
      expect(
        tufts.some(
          (u, j) =>
            j < i &&
            (t.x - u.x) ** 2 + (t.z - u.z) ** 2 < (2 * tuftRadius) ** 2,
        ),
      ).toBe(false);
    }
    expect(sampleMeadow(randomSource(), obstacles)).toEqual(tufts);
  });
  it("stops trying when all candidates land at the same point", () => {
    expect(sampleMeadow(() => 0, [])).toHaveLength(1);
    expect(sampleMeadow(() => 0, [{ x: 0, z: 0, radius: 32 }])).toHaveLength(0);
  });
});
