import { describe, expect, it } from "vitest";
import {
  shadowRefresh,
  shaftPosition,
  terrainPixel,
  terrainWidth,
} from "./garden-lighting";

describe("Garden lighting", () => {
  it.each([true, false])(
    "limits shadow passes and restores the resting pose (compact %s)",
    (compact) => {
      const refresh = shadowRefresh(compact);
      expect(refresh(0, 0)).toBe(false);
      expect(refresh(0.1, 100)).toBe(true);
      expect(refresh(0.11, 140)).toBe(false);
      expect(refresh(0.12, 220)).toBe(!compact);
      expect(refresh(0, 230)).toBe(true);
      expect(refresh(0, 250)).toBe(false);
    },
  );
  it.each([512, 1024])("aligns ground and instance UVs at %i px", (size) => {
    expect(terrainPixel(0, 0, size)).toEqual([size / 2, size / 2]);
    for (const [x, z] of [
      [-600, 420],
      [360, -120],
      [150, 0],
    ] as const) {
      const [u, v] = terrainPixel(x, z, size);
      expect(u / size).toBeCloseTo(0.5 + x / terrainWidth);
      expect(1 - v / size).toBeCloseTo(0.5 - z / terrainWidth);
    }
  });
  it("moves shafts across the view and hides them when facing away", () => {
    expect(shaftPosition(0).left).toBeLessThan(50);
    expect(shaftPosition(1).left).toBeGreaterThan(50);
    expect(shaftPosition(Math.PI).opacity).toBe(0);
    expect(shaftPosition(0).opacity).toBe(1);
  });
});
