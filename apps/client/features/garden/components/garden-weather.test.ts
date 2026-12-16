import * as THREE from "three";
import { expect, it } from "vitest";
import { gardenRain, weatherAt, weatherInterval } from "./garden-weather";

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
