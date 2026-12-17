import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { groundMist, mistDensity, moisture } from "./garden-ground-mist";
import { weatherAt } from "./garden-weather";

describe("ground mist", () => {
  it("responds to changing weather and fades out in bright sun", () => {
    const density = (time: number) => {
      const { mist, rain } = weatherAt("auto", time);
      return mistDensity(mist, rain, 0.8, false);
    };
    expect(density(0)).toBe(0);
    expect(density(45000)).toBeLessThan(density(90000));
    expect(density(90000)).toBeLessThan(density(135000));
    expect(density(179999)).toBeCloseTo(density(0));
    expect(mistDensity(1, 0, 1, true)).toBeGreaterThan(density(135000));
    expect(mistDensity(0, 0, 0.3, false)).toBeGreaterThan(0);
  });
  it("concentrates near water and roots without stacking opacity", () => {
    const tree = { x: 20, z: -50 };
    const clear = moisture(20, -50, null, []);
    const root = moisture(20, -50, null, [tree]);
    expect(root).toBeGreaterThan(clear);
    expect(moisture(20, -50, null, [tree, tree])).toBe(root);
    expect(moisture(40, 10, { x: 0, z: 0, radius: 135 }, [])).toBeGreaterThan(
      root,
    );
    expect(moisture(1200, 0, null, [])).toBe(0);
  });
  it.each([true, false])(
    "follows terrain and the scene clock without a reflection pass (compact %s)",
    (compact) => {
      const scene = new THREE.Scene();
      const resources: { dispose: () => void }[] = [];
      const update = groundMist(
        scene,
        (item) => {
          resources.push(item);
          return item;
        },
        compact,
        null,
        [],
        (x, z) => x - z,
      );
      const layer = scene.children[0] as THREE.Mesh<
        THREE.PlaneGeometry,
        THREE.ShaderMaterial
      >;
      expect(layer.layers.isEnabled(0)).toBe(false);
      expect(layer.layers.isEnabled(1)).toBe(true);
      expect(layer.material.depthWrite).toBe(false);
      expect(layer.material.forceSinglePass).toBe(true);
      const points = layer.geometry.getAttribute("position");
      expect(points.count).toBe(compact ? 1681 : 4225);
      expect(points.getY(1)).toBeCloseTo(points.getX(1) - points.getZ(1));
      update(2200, false, 0);
      expect(layer.visible).toBe(false);
      update(2200, false, 0.4);
      expect(layer.visible).toBe(true);
      update(2200, true, 0.6);
      expect(layer.material.uniforms.seconds!.value).toBe(2.2);
      update(0, true, 0.6);
      expect(layer.material.uniforms.seconds!.value).toBe(0);
      expect(scene.children).toHaveLength(1);
      resources.forEach((resource) => resource.dispose());
    },
  );
});
