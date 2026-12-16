import * as THREE from "three";
import { describe, it, expect } from "vitest";
import { gardenAir, leafFlight } from "./garden-air";

describe("garden air", () => {
  it("drifts from the branch to ground level without moving the tip", () => {
    const tip = new THREE.Vector3(10, 100, 30);
    const at = (t: number) => leafFlight(tip, t, 1, new THREE.Vector3());
    expect(at(0)).toEqual(tip);
    expect(at(0.4).y).toBeGreaterThan(at(0.8).y);
    expect(at(1).y).toBe(2);
    expect(at(1).x).toBeGreaterThan(tip.x);
    expect(tip.toArray()).toEqual([10, 100, 30]);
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
      const first = leaves.instanceMatrix.array.slice();
      update(0.5, true, 520, 1);
      expect(leaves.instanceMatrix.array).not.toEqual(first);
      update(0, false, 520, 1);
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
      const pink = leaves.instanceColor!.array.slice();
      update(0.5, false, 520, 1, "autumn");
      expect(leaves.instanceColor!.array).not.toEqual(pink);
    },
  );
});
