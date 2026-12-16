import { it, expect, describe } from "vitest";
import * as THREE from "three";
import { flight, wildlife, wildlifeAnchors } from "./garden-wildlife";
import { swim } from "./garden-pond";

describe("garden wildlife", () => {
  it.each(["bird", "butterfly", "dragonfly"] as const)(
    "returns each %s to its starting position between gusts",
    (kind) => {
      const v = new THREE.Vector3();
      for (let i = 0; i < 4; i++) {
        expect(flight(kind, 0, i, v).length()).toBe(0);
        expect(flight(kind, 0.5, i, v).y).toBeGreaterThan(0);
        expect(flight(kind, 1, i, v).length()).toBe(0);
      }
    },
  );
  it("limits visitors to separated flowers or perches", () => {
    const points = [0, 1, 120, 270, 900].map((x) => new THREE.Vector3(x, 0, 0));
    expect(wildlifeAnchors(points, 2, 90)).toEqual([points[0], points[2]]);
    expect(wildlifeAnchors(points, 6, 90)).toHaveLength(3);
  });
  it("keeps koi within the smallest shoreline and closes their paths", () => {
    for (let i = 0; i < 3; i++) {
      const pose = new THREE.Vector4();
      for (let frame = 0; frame <= 100; frame++) {
        swim(frame / 100, i, pose);
        expect(Math.hypot(pose.x, pose.y / 0.69) + 0.24).toBeLessThan(0.73);
        expect(Math.hypot(pose.z, pose.w)).toBeCloseTo(1);
      }
      expect(pose.sub(swim(0, i, new THREE.Vector4())).length()).toBeLessThan(
        0.00001,
      );
    }
  });
  it("omits dragonflies without water and hides daytime wildlife at night", () => {
    const scene = new THREE.Scene();
    const update = wildlife(
      scene,
      (x) => x,
      [new THREE.Vector3()],
      [],
      null,
      false,
    );
    expect(scene.children).toHaveLength(2);
    update(0.5, false);
    for (const mesh of scene.children) {
      expect(mesh.visible).toBe(true);
      expect(mesh.layers.isEnabled(1)).toBe(true);
      if (mesh instanceof THREE.InstancedMesh) {
        expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true);
        mesh.geometry.dispose();
        mesh.material.dispose();
        mesh.dispose();
      }
    }
    update(0, true);
    expect(scene.children.every((m) => !m.visible)).toBe(true);
  });
});
