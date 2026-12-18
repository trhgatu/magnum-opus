import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { frostLayer } from "./garden-season";
import {
  fallenDebris,
  dryLeaf,
  fern,
  mushroom,
  pavingStone,
  mossTile,
  soilGrain,
  soilSurface,
} from "./garden-floor";

describe("garden floor", () => {
  it("rests curled litter on the soil at every instance scale", () => {
    const leaf = dryLeaf();
    leaf.computeBoundingBox();
    expect(leaf.boundingBox!.min.y).toBeCloseTo(0, 6);
    expect(leaf.boundingBox!.max.y).toBeGreaterThan(0.35);
    const p = leaf.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      expect(p.getY(i)).toBeGreaterThanOrEqual(-1e-6);
      expect(leaf.getAttribute("color").getY(i)).toBeGreaterThan(0);
    }
    leaf.dispose();
  });
  it("packs relief, roughness, moss and grit without shifting placement seeds", () => {
    let calls = 0;
    const pixels = soilGrain(() => (++calls % 128) / 128);
    expect(calls).toBe(128 * 128);
    expect(pixels.length).toBe(128 * 128 * 4);
    const low = 4 * 12,
      moss = 4 * 105,
      grit = 4 * 126;
    expect(pixels[low]).toBeLessThan(pixels[moss]!);
    expect(pixels[low + 1]).toBeLessThan(pixels[moss + 1]!);
    expect(pixels[low + 2]).toBeLessThan(pixels[moss + 2]!);
    expect(pixels[grit + 3]).toBeGreaterThan(pixels[moss + 3]!);
    expect(soilGrain(() => 0.5)).toEqual(soilGrain(() => 0.5));
  });
  it("keeps frost and wetness live on the same ground shader", () => {
    const ground = new THREE.MeshStandardMaterial();
    const frost = frostLayer(ground);
    const rain = soilSurface(ground, frost);
    const shader = {
      uniforms: {},
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as Parameters<typeof ground.onBeforeCompile>[0];
    ground.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    frost.value = 0.92;
    rain.value = 0.7;
    expect(shader.uniforms.gardenFrost).toBe(frost);
    expect(shader.uniforms.soilSnow).toBe(frost);
    expect(shader.uniforms.soilWet!.value).toBe(0.7);
    expect(shader.fragmentShader).toContain("texelRoughness.b");
    expect(THREE.ShaderChunk.roughnessmap_fragment).toContain("texelRoughness");
    ground.dispose();
  });
  it("blends green moss and warm soil while preserving the terrain random stream", () => {
    let calls = 0;
    const pixels = mossTile(() => (++calls % 128) / 128);
    expect(calls).toBe(128 * 128);
    expect(pixels.length).toBe(128 * 128 * 4);
    const soil = 4 * 12,
      moss = 4 * 105;
    expect(pixels[soil]).toBeGreaterThan(pixels[soil + 1]!);
    expect(pixels[moss + 1]).toBeGreaterThan(pixels[moss]!);
    expect(pixels.every((value, i) => i % 4 !== 3 || value === 255)).toBe(true);
  });
  it("keeps leaf litter away from the path and within the canopy", () => {
    const tree = { x: 20, z: 8, radius: 28 };
    const full = fallenDebris(tree, [], 26);
    expect(full).toHaveLength(26);
    expect(full.filter((o) => o.twig)).toHaveLength(3);
    expect(fallenDebris(tree, [], 12)).toEqual(full.slice(0, 12));
    const step = { x: full[0]!.x, z: full[0]!.z, radius: 32 };
    const visible = fallenDebris(tree, [step], 26);
    expect(visible.length).toBeLessThan(full.length);
    expect(visible.length).toBeGreaterThan(0);
    for (const { x, z } of visible) {
      expect(Math.hypot(x - step.x, z - step.z)).toBeGreaterThanOrEqual(41);
      expect(Math.hypot(x - tree.x, z - tree.z)).toBeLessThan(80);
    }
  });
  it("separates debris across adjacent canopies and stops when the ground is full", () => {
    const tree = { x: 0, z: 0, radius: 28 };
    const first = fallenDebris(tree, [], 26);
    const second = fallenDebris({ ...tree, x: 80 }, [], 26, first);
    expect(second.length).toBeGreaterThan(12);
    const all = [...first, ...second];
    all.forEach((p, i) => {
      for (const other of all.slice(0, i))
        expect(Math.hypot(p.x - other.x, p.z - other.z)).toBeGreaterThanOrEqual(
          p.radius + other.radius,
        );
    });
    expect(fallenDebris(tree, [], 26, [{ ...tree, radius: 150 }])).toEqual([]);
  });
  it("generates finite plant and stone geometry with matching colors", () => {
    for (const g of [fern(), mushroom(), pavingStone()]) {
      const count = g.getAttribute("position").count;
      expect(count).toBeGreaterThan(0);
      expect(g.getAttribute("color").count).toBe(count);
      for (const attr of Object.values(g.attributes))
        expect(attr.array.every(Number.isFinite)).toBe(true);
      g.dispose();
    }
  });
});
