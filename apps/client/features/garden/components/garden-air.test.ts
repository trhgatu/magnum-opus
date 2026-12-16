import * as THREE from "three";
import { describe, it, expect } from "vitest";
import { fireflyPulse, gardenAir, leafFlight } from "./garden-air";

describe("garden air", () => {
  it("staggered glow stays within the brightness budget", () => {
    expect(fireflyPulse(0, 0, 1)).toBeGreaterThan(fireflyPulse(0, Math.PI, 1));
    for (let i = 0; i < 500; i++) {
      const pulse = fireflyPulse(i / 20, 0.8, 1.1);
      expect(pulse).toBeGreaterThanOrEqual(0.12);
      expect(pulse).toBeLessThanOrEqual(1);
    }
  });

  it("drifts from the branch to ground level without moving the tip", () => {
    const tip = new THREE.Vector3(10, 100, 30);
    const at = (t: number) => leafFlight(tip, t, 1, new THREE.Vector3());
    expect(at(0)).toEqual(tip);
    expect(at(0.4).y).toBeGreaterThan(at(0.8).y);
    expect(at(1).y).toBe(2);
    expect(at(1).x).toBeGreaterThan(tip.x);
    expect(tip.toArray()).toEqual([10, 100, 30]);
  });
  it("lands on the terrain and lets wind change drift independently of gravity", () => {
    const tip = new THREE.Vector3(0, 120, 0);
    const at = (progress: number, travel: number, petal = false) =>
      leafFlight(tip, progress, 0, new THREE.Vector3(), petal, travel);
    expect(at(0.5, 0.3).y).toBeCloseTo(at(0.5, 0.8).y);
    expect(at(0.5, 0.3).x).toBeLessThan(at(0.5, 0.8).x);
    expect(at(1, 1, true).x).toBeGreaterThan(at(1, 1).x);
    expect(at(1, 1).z).toBeCloseTo(0.32 * at(1, 1).x);
    expect(
      leafFlight(tip, 1, 0, new THREE.Vector3(), true, 1, () => 17).y,
    ).toBe(19);
  });
  it("keeps landed leaves still across gusts, pauses and weather changes", () => {
    const scene = new THREE.Scene();
    const update = gardenAir(
      scene,
      (x) => x,
      [new THREE.Vector3(0, 100, 0)],
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(100, 0, 0),
      ]),
      () => 0,
      false,
      () => 6,
    );
    const leaves = scene.children.find(
      (o) => o instanceof THREE.InstancedMesh,
    )!;
    const pose = () => leaves.instanceMatrix.array.slice();
    update(0.5, false, 500, 0, "autumn", 3100);
    const before = pose();
    update(0.5, false, 500, 0, "autumn", 3100);
    expect(pose()).toEqual(before);
    update(0.56, false, 500, 0, "autumn", 3300);
    const landed = pose();
    expect(landed[13]).toBeCloseTo(8);
    update(0.6, false, 500, 0, "autumn", 3400);
    expect(pose()).toEqual(landed);
    update(0.8, false, 500, 0, "autumn", 4400);
    expect(Math.hypot(...pose().slice(0, 3))).toBe(0);
    update(0, false, 500, 0, "autumn", 0);
    expect(leaves.visible).toBe(false);
  });
  it.each([
    [true, 8, 18],
    [false, 18, 42],
  ] as const)(
    "bounds the effect and hides resting leaves (compact %s)",
    (compact, count, points) => {
      const scene = new THREE.Scene();
      const tips = Array.from(
        { length: 50 },
        (_, i) => new THREE.Vector3(i, 100, 0),
      );
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(100, 0, 0),
      ]);
      const update = gardenAir(
        scene,
        (x) => x,
        tips,
        path,
        () => 0.5,
        compact,
      );
      const leaves = scene.children.find(
        (o) => o instanceof THREE.InstancedMesh,
      )!;
      const lights = scene.children.find((o) => o instanceof THREE.Points)!;
      update(0.5, true, 520, 0);
      expect(leaves.visible).toBe(true);
      expect(leaves.count).toBe(count);
      expect(lights.geometry.getAttribute("position").count).toBe(points);
      const insects = lights.geometry.getAttribute("insect");
      const pulse = lights.geometry.getAttribute("pulse");
      const xyz = lights.geometry.getAttribute("position");
      expect(Array.from(insects.array).filter(Boolean)).toHaveLength(points);
      const still = xyz.array.slice();
      const glow = pulse.array.slice();
      update(0, true, 520, 2, "autumn", 3100);
      expect(xyz.array).toEqual(still);
      expect(pulse.array).toEqual(glow);
      // The fixed random source gives every visitor seed π and speed 0.9.
      update(0, true, 520, 2, "autumn", (3000 * Math.PI) / 2.1);
      expect(xyz.array).not.toEqual(still);
      expect(pulse.array).not.toEqual(glow);
      update(0, true, 520, 0, "winter");
      expect(Array.from(insects.array).filter(Boolean)).toHaveLength(
        Math.ceil(points / 4),
      );
      update(0, false, 520, 0, "winter");
      expect(Array.from(insects.array).every((value) => value === 0)).toBe(
        true,
      );
      update(0.5, true, 520, 0);
      const first = leaves.instanceMatrix.array.slice();
      update(0.5, true, 520, 1);
      expect(leaves.instanceMatrix.array).not.toEqual(first);
      update(0, false, 520, 2, "autumn", 9300);
      // A new gust does not reset the independent fall clock.
      expect(leaves.visible).toBe(true);
      update(0, false, 520, 0);
      expect(leaves.visible).toBe(false);
      const positions = lights.geometry.getAttribute("position");
      const rest = positions.getX(0);
      update(0.5, false, 520, 1);
      const drift = positions.getX(0);
      update(0.5, true, 520, 1);
      expect(drift).toBeGreaterThan(positions.getX(0));
      update(1, false, 520, 1);
      expect(positions.getX(0)).toBeCloseTo(rest);
      update(0.5, false, 520, 1, "winter");
      expect(leaves.visible).toBe(false);
      update(0.5, false, 520, 1, "summer");
      expect(leaves.count).toBe(Math.ceil(count / 4));
      update(0.5, false, 520, 1, "spring");
      expect(leaves.count).toBe(count);
      expect(leaves.geometry.index!.count).toBe(30);
      const blossom = leaves.geometry;
      const pink = leaves.instanceColor!.array.slice();
      update(0.5, false, 520, 1, "autumn");
      expect(leaves.geometry).not.toBe(blossom);
      expect(leaves.instanceColor!.array).not.toEqual(pink);
    },
  );
});
