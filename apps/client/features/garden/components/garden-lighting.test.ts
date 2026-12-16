import { ShaderLib, ShaderChunk } from "three";
import { describe, expect, it } from "vitest";
import {
  canopyStrength,
  canopyTransmission,
  shadowRefresh,
  shaftPosition,
  terrainPixel,
  terrainWidth,
} from "./garden-lighting";

describe("Garden lighting", () => {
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
