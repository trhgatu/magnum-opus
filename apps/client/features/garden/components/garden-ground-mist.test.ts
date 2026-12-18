import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  atmosphere,
  groundMist,
  mistDensity,
  moisture,
} from "./garden-ground-mist";
import { surfaceMoisture, weatherAt } from "./garden-weather";

describe("atmospheric depth", () => {
  it("clears residual mist as the soil dries and parks immediately with reduced motion", () => {
    const clear = weatherAt("clear", 0);
    const sample = (wet: number) => atmosphere(clear, wet, 0.8, false, 1340);
    const dry = sample(0),
      damp = sample(surfaceMoisture(1, 0, 12000, false)),
      fresh = sample(1);
    expect(fresh.near).toBeLessThan(damp.near);
    expect(damp.far).toBeLessThan(dry.far);
    expect(fresh.density).toBeGreaterThan(damp.density);
    expect(damp.density).toBeGreaterThan(dry.density);
    expect(fresh.shafts).toBeGreaterThan(dry.shafts);
    expect(sample(surfaceMoisture(1, 0, 16, true))).toEqual(dry);
  });
  it("suppresses shafts in rain and darkness and counts steady rain once", () => {
    const rain = weatherAt("rain", 0);
    const storm = atmosphere(rain, 1, 1, false, 900);
    expect(storm.humidity).toBe(rain.mist);
    expect(storm.shafts).toBe(0);
    expect(atmosphere(weatherAt("clear", 0), 1, 1, true, 900).shafts).toBe(0);
  });
  it("keeps the fog range ordered and compensates for camera retreat through the weather cycle", () => {
    for (let time = 0; time < 180000; time += 1000) {
      const weather = weatherAt("auto", time);
      const home = atmosphere(weather, 1, 0, false, 1340);
      const far = atmosphere(weather, 1, 0, false, 1840);
      expect(home.near).toBeGreaterThan(0);
      expect(home.far).toBeGreaterThan(home.near);
      expect(far.near - home.near).toBeCloseTo(500);
      expect(far.far - home.far).toBeCloseTo(500);
    }
  });
});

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
