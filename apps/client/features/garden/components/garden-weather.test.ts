import * as THREE from "three";
import { expect, it } from "vitest";
import {
  gardenRain,
  weatherAt,
  weatherInterval,
  surfaceMoisture,
  windStrength,
} from "./garden-weather";

it("retains water after rain and dries consistently across frame rates", () => {
  const wet = surfaceMoisture(0, 1, 3000, false);
  expect(wet).toBeGreaterThan(0.95);
  const drying = surfaceMoisture(wet, 0, 3000, false);
  expect(drying).toBeGreaterThan(0.7);
  let stepped = wet;
  for (let i = 0; i < 90; i++)
    stepped = surfaceMoisture(stepped, 0, 1000 / 30, false);
  expect(stepped).toBeCloseTo(drying, 8);
  expect(surfaceMoisture(drying, 0, 0, false)).toBe(drying);
  expect(surfaceMoisture(drying, 0, 90000, false)).toBe(0);
});

it("starts at the selected weather and settles immediately with reduced motion", () => {
  expect(surfaceMoisture(undefined, 1, 0, false)).toBe(1);
  expect(surfaceMoisture(1, 0, 0, true)).toBe(0);
  expect(surfaceMoisture(0, 1, 0, true)).toBe(1);
});

it("keeps clear wind unchanged and limits bending in stronger gusts", () => {
  expect(windStrength(weatherAt("clear", 0).wind)).toBe(1);
  expect(windStrength(weatherAt("mist", 0).wind)).toBeLessThan(1);
  expect(windStrength(weatherAt("rain", 0).wind)).toBeGreaterThan(1);
  expect(windStrength(10)).toBeLessThanOrEqual(1.4);
});

it("holds each preset, eases through the cycle and wraps back to clear", () => {
  const modes = ["clear", "cloudy", "rain", "mist", "clear"] as const;
  modes.forEach((mode, index) => {
    const time = index * weatherInterval;
    const preset = weatherAt(mode, 0);
    expect(weatherAt("auto", time)).toEqual(preset);
    expect(weatherAt("auto", time + 30000)).toEqual(preset);
    expect(weatherAt(mode, time + 39000)).toEqual(preset);
    if (index > 0) {
      const previous = weatherAt("auto", time - 1);
      expect(previous.cloud).toBeCloseTo(preset.cloud, 5);
      expect(previous.rain).toBeCloseTo(preset.rain, 5);
      expect(previous.wind).toBeCloseTo(preset.wind, 5);
      expect(previous.mist).toBeCloseTo(preset.mist, 5);
    }
  });
  expect(weatherAt("auto", weatherInterval + 37500).rain).toBeCloseTo(0.5);
});

it.each([
  [true, 32, 1250],
  [false, 96, 3000],
] as const)(
  "keeps only canopy drips while drying (compact %s)",
  (compact, limit, count) => {
    const scene = new THREE.Scene();
    const tips = Array.from(
      { length: 110 },
      (_, i) => new THREE.Vector3(i, 85, 20),
    );
    const update = gardenRain(
      scene,
      (x) => x,
      compact,
      () => 0.5,
      tips,
      () => 5,
    );
    const rain = scene.children[0] as THREE.LineSegments<
      THREE.BufferGeometry,
      THREE.ShaderMaterial
    >;
    expect(scene.children).toHaveLength(1);
    const landing = rain.geometry.getAttribute("landing");
    expect(landing.getY(0)).toBe(0);
    expect(landing.getX(2 * count)).toBe(5);
    expect(landing.getY(2 * count)).toBe(80);
    update(1000, 1, false);
    expect(rain.geometry.drawRange.count).toBe(2 * (count + limit));
    update(2000, 0, false, 0.65);
    expect(rain.visible).toBe(true);
    expect(rain.geometry.drawRange).toEqual({
      start: count * 2,
      count: limit * 2,
    });
    update(3000, 0, false, 0.65, true);
    expect(rain.visible).toBe(false);
    update(4000, 0, false, 0.1);
    expect(rain.visible).toBe(false);
    rain.geometry.dispose();
    rain.material.dispose();
  },
);

it.each([
  [true, 1250],
  [false, 3000],
] as const)(
  "bounds rain in one batch and excludes it from reflections (compact %s)",
  (compact, count) => {
    const scene = new THREE.Scene();
    const update = gardenRain(
      scene,
      (x) => x,
      compact,
      () => 0.4,
    );
    const rain = scene.children[0] as THREE.LineSegments<
      THREE.BufferGeometry,
      THREE.ShaderMaterial
    >;
    expect(scene.children).toHaveLength(1);
    expect(rain.geometry.getAttribute("position").count).toBe(count * 2);
    expect(rain.layers.isEnabled(0)).toBe(false);
    expect(rain.layers.isEnabled(1)).toBe(true);
    expect(rain.visible).toBe(false);
    update(2100, 1, false);
    expect(rain.visible).toBe(true);
    expect(rain.material.uniforms.clock!.value).toBeCloseTo(2.1);
    update(2100, 0, true);
    expect(rain.visible).toBe(false);
    rain.geometry.dispose();
    rain.material.dispose();
  },
);
