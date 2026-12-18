import { expect, it } from "vitest";
import { shadowRefresh } from "./garden-lighting";
import { crosswind, windPhase } from "./garden-wind";

it("varies the heading between gusts without reversing the prevailing wind", () => {
  expect(crosswind(1)).toBeGreaterThan(crosswind(0));
  expect(crosswind(2)).toBeLessThan(crosswind(0));
  for (let i = 0; i < 300; i++) {
    const heading = crosswind(i / 100);
    expect(heading).toBeGreaterThan(0);
    expect(heading).toBeLessThan(0.64);
    expect(crosswind(3 + i / 100)).toBeCloseTo(heading, 10);
  }
});

it("keeps direction and angular speed continuous at gust boundaries", () => {
  const step = 0.00001;
  for (const t of [1, 2, 3]) {
    const before = (crosswind(t) - crosswind(t - step)) / step;
    const after = (crosswind(t + step) - crosswind(t)) / step;
    expect(before).toBeCloseTo(after, 4);
  }
});

it("refreshes repeated phases with new headings and parks reduced motion shadows", () => {
  const refresh = shadowRefresh(false);
  const sample = (cycles: number, reduced = false) =>
    refresh(
      windPhase(cycles % 1, reduced),
      cycles * 6200,
      !reduced,
      600,
      1,
      16,
      false,
      crosswind(reduced ? 0 : cycles),
    );
  expect(sample(0.5)).toBe(true);
  expect(sample(1.5)).toBe(true);
  expect(sample(2, true)).toBe(true);
  expect(sample(3, true)).toBe(false);
});
