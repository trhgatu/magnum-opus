import { ShaderLib, ShaderChunk } from "three";
import { describe, expect, it } from "vitest";
import { windPhase } from "./garden-wind";
import {
  canopyStrength,
  canopyTransmission,
  shadowRadius,
  shadowRefresh,
  shaftPosition,
  terrainPixel,
  terrainWidth,
} from "./garden-lighting";

describe("Garden lighting", () => {
  it.each([true, false])(
    "softens cloudy and moonlit shadows within bounded radii (compact %s)",
    (compact) => {
      const clear = shadowRadius(compact, false, 1);
      const cloudy = shadowRadius(compact, false, 0.5);
      expect(clear).toBe(compact ? 2.6 : 5);
      expect(cloudy).toBeGreaterThan(clear);
      expect(shadowRadius(compact, true, 0.5)).toBeGreaterThan(cloudy);
      expect(shadowRadius(compact, false, 0)).toBeGreaterThan(cloudy);
      expect(shadowRadius(compact, true, 0)).toBeLessThanOrEqual(clear * 2.2);
      expect(shadowRadius(compact, false, -1)).toBe(
        shadowRadius(compact, false, 0),
      );
    },
  );
  it("updates shadows once when reduced motion starts at the loop boundary", () => {
    const refresh = shadowRefresh(false);
    const tick = (phase: number, reduced: boolean, now: number) =>
      refresh(windPhase(phase, reduced), now, !reduced, 320, 1, 16);
    expect(tick(0, true, 0)).toBe(true);
    expect(tick(0.5, true, 500)).toBe(false);
    expect(tick(0, false, 501)).toBe(true);
    expect(tick(0, true, 502)).toBe(true);
  });
  it("attenuates backlighting under cloud cover and disables it at night", () => {
    expect(canopyStrength(false, 1)).toBe(1);
    expect(canopyStrength(false, 0.44)).toBeGreaterThan(0);
    expect(canopyStrength(false, 0.44)).toBeLessThan(1);
    expect(canopyStrength(false, 0.08)).toBe(0);
    expect(canopyStrength(true, 1)).toBe(0);
  });
  it("uses the existing directional shadow and leaf sample before combining diffuse light", () => {
    const source = canopyTransmission(ShaderLib.standard.fragmentShader);
    const expanded = source.replace(
      "#include <lights_fragment_begin>",
      ShaderChunk.lights_fragment_begin,
    );
    const shadow = expanded.indexOf("getShadow( directionalShadowMap");
    const transmission = expanded.indexOf("transmitted*directLight.color");
    expect(shadow).toBeGreaterThan(0);
    expect(transmission).toBeGreaterThan(shadow);
    expect(transmission).toBeLessThan(expanded.indexOf("vec3 outgoingLight ="));
    expect(ShaderChunk.map_fragment).toContain("sampledDiffuseColor");
    expect(source.match(/texture2D\(/g)).toEqual(
      ShaderLib.standard.fragmentShader.match(/texture2D\(/g),
    );
  });
  it.each([true, false])(
    "limits shadow passes and restores the resting pose (compact %s)",
    (compact) => {
      const refresh = shadowRefresh(compact);
      const tick = (phase: number, now: number, moving = true, dirty = false) =>
        refresh(phase, now, moving, 1300, 0.88, 16, dirty);
      expect(tick(0, 0)).toBe(false);
      expect(tick(0, 1, true, true)).toBe(true);
      expect(tick(0.5, 300)).toBe(true);
      expect(tick(0.51, 340)).toBe(false);
      expect(tick(0.52, 420)).toBe(!compact);
      expect(tick(0.53, 430, false)).toBe(true);
      expect(tick(0.53, 850, false)).toBe(false);
      expect(tick(0.53, 851, false, true)).toBe(true);
      expect(tick(0, 860, false)).toBe(true);
      expect(tick(0, 960, false)).toBe(false);
    },
  );
  it.each([true, false])(
    "prioritizes nearby sunlit shadows without exceeding the gust budget (compact %s)",
    (compact) => {
      const passes = (distance: number, intensity: number, frameMs: number) => {
        const refresh = shadowRefresh(compact);
        let count = 0;
        for (let now = 0; now < 6200; now += 1000 / (compact ? 30 : 60)) {
          if (refresh(now / 6200, now, true, distance, intensity, frameMs))
            count++;
        }
        return count;
      };
      const near = passes(300, 0.88, 16);
      const far = passes(1300, 0.88, 16);
      expect(near).toBeGreaterThan(far);
      expect(near).toBeLessThanOrEqual(compact ? 47 : 94);
      expect(passes(300, 0.88, 60)).toBe(far);
      expect(passes(300, 0.09, 16)).toBeLessThan(far);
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
