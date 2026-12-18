import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  bank,
  pondSite,
  pondWater,
  touchesPond,
  lilyPad,
  lilyPetal,
  padShade,
  swim,
} from "./garden-pond";
describe("garden pond", () => {
  it("tracks blended rainfall and changes wake speed without jumping the fish", () => {
    const scene = new THREE.Scene();
    const resources = new Set<{ dispose: () => void }>();
    const update = pondWater(
      scene,
      pondSite([])!,
      true,
      (item) => {
        resources.add(item);
        return item;
      },
      [],
    );
    const pond = scene.children[0] as THREE.Mesh<
      THREE.BufferGeometry,
      THREE.ShaderMaterial
    >;
    const u = pond.material.uniforms;
    update(1400, false, "summer", 1, 0);
    expect(u.phase!.value).toBe(0.25);
    expect(u.rain!.value).toBe(0);
    const fish = u.fish!.value[0].clone();
    update(1400, true, "winter", 0.25, 0.6);
    expect(u.rain!.value).toBe(0.6);
    expect(u.swimRate!.value).toBe(0.25);
    expect(u.fish!.value[0]).toEqual(fish);
    update(2800, true, "winter", 0.25, 1);
    expect(u.fishPhase!.value).toBe(0.3125);
    expect(u.phase!.value).toBe(0.5);
    update(0, false, "summer", 1, 0);
    expect(u.fishPhase!.value).toBe(0);
    expect(u.rain!.value).toBe(0);
    for (const item of resources) item.dispose();
  });
  it("keeps each koi heading tangent to its path, including the loop boundary", () => {
    for (let i = 0; i < 3; i++) {
      const pose = (phase: number) => swim(phase, i, new THREE.Vector4());
      const turns = [];
      for (let frame = 0; frame < 120; frame++) {
        const phase = frame / 120;
        const current = pose(phase);
        const diff = pose((phase + 0.0001) % 1).sub(pose((phase + 0.9999) % 1));
        const speed = Math.hypot(diff.x, diff.y);
        turns.push(speed);
        expect((current.z * diff.x + current.w * diff.y) / speed).toBeCloseTo(
          1,
          5,
        );
        const other = swim(phase, (i + 1) % 3, new THREE.Vector4());
        expect(
          Math.hypot(other.x - current.x, other.y - current.y),
        ).toBeGreaterThan(0.17);
      }
      expect(Math.max(...turns)).toBeGreaterThan(1.4 * Math.min(...turns));
    }
  });

  it("keeps leaf and petal geometry finite and tinted", () => {
    for (const geometry of [lilyPad(), lilyPetal()]) {
      expect(geometry.getAttribute("position").count).toBe(
        geometry.getAttribute("color").count,
      );
      for (const attribute of Object.values(geometry.attributes))
        expect(attribute.array.every(Number.isFinite)).toBe(true);
      geometry.dispose();
    }
  });

  it("places the pad shadow in the correct quadrant of an offset pond", () => {
    const map = padShade({ x: 415, z: 232, radius: 200 }, [
      { x: 515, z: 182, radius: 12 },
    ]);
    const { data, width } = map.image;
    if (!data) throw new Error("Missing pond shadow pixels");
    expect(data[80 * width + 96]).toBeLessThan(200);
    expect(data[48 * width + 96]).toBe(255);
    expect(data[80 * width + 32]).toBe(255);
    map.dispose();
  });
  it("moves away from occupied sites and omits water in crowded gardens", () => {
    const first = pondSite([])!;
    const blocker = { ...first, radius: 100 };
    const next = pondSite([blocker])!;
    expect(next).not.toEqual(first);
    expect(touchesPond(next, blocker)).toBe(false);
    expect(pondSite([{ x: 0, z: 0, radius: 1100 }])).toBeNull();
  });
  it("reserves the full irregular shore within the flat clearing", () => {
    const site = pondSite([])!;
    for (let i = 0; i < 96; i++) {
      const a = (i * Math.PI) / 48,
        r = bank(a) * site.radius;
      const x = site.x + Math.cos(a) * r,
        z = site.z + 0.69 * Math.sin(a) * r;
      expect(Math.hypot(x, z)).toBeLessThan(800);
      expect(touchesPond(site, { x, z, radius: 0 })).toBe(true);
      expect(bank(a)).toBeGreaterThan(0.7);
    }
    expect(bank(Math.PI * 2)).toBeCloseTo(bank(0));
  });
});
