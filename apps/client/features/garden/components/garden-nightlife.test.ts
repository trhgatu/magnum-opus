import * as THREE from "three";
import { expect, it } from "vitest";
import { fireflyReply } from "./garden-air";
import { clearSummer, ecosystem } from "./garden-ecosystem";
import { weatherAt } from "./garden-weather";
import { mothFlight, mothSites, nightMoths } from "./garden-nightlife";

it("staggers firefly replies within the original brightness range", () => {
  const leader = { seed: 0, speed: 1 };
  const reply = (time: number, slot: number) =>
    fireflyReply(time, Math.PI, 0.9, leader, slot);
  expect(reply(0.32, 1)).toBeGreaterThan(reply(0, 1));
  expect(reply(0.64, 2)).toBeGreaterThan(reply(0.32, 2));
  for (let i = 0; i < 100; i++) {
    const pulse = reply(i / 10, 2);
    expect(pulse).toBeGreaterThanOrEqual(0.119);
    expect(pulse).toBeLessThanOrEqual(1);
  }
});

it("prefers lamps and keeps distinct flower patches within the moth budget", () => {
  const lamp = new THREE.Vector3(0, 56, 0);
  const flowers = [10, 180, 360, 540, 720, 900].map(
    (x) => new THREE.Vector3(x, 20, 0),
  );
  expect(mothSites([lamp], flowers, true)).toEqual([lamp, flowers[1]]);
  expect(mothSites([], flowers, false)).toEqual(flowers.slice(0, 4));
  expect(mothSites([], [], false)).toEqual([]);
});

it("keeps the wings clear of the lantern frame", () => {
  const actor = new THREE.Object3D(),
    lamp = new THREE.Vector3(100, 56, 80);
  for (let i = 0; i < 200; i++) {
    mothFlight(lamp, i * 0.1, 0, actor);
    const p = actor.position;
    expect(Math.hypot(p.x - lamp.x, p.z - lamp.z)).toBeGreaterThan(31);
    expect(p.y).toBeGreaterThan(lamp.y);
  }
});

it("freezes both batches, resets and shelters moths in daylight, rain and winter", () => {
  const scene = new THREE.Scene();
  const update = nightMoths(scene, (x) => x, [new THREE.Vector3(0, 20, 0)])!;
  const meshes = scene.children as THREE.InstancedMesh[];
  expect(meshes).toHaveLength(2);
  const pose = () => meshes.map((mesh) => mesh.instanceMatrix.array.slice());
  update(0, true, clearSummer);
  const rest = pose();
  update(1000, true, clearSummer);
  const moving = pose();
  expect(moving).not.toEqual(rest);
  update(1000, true, clearSummer);
  expect(pose()).toEqual(moving);
  update(1200, false, clearSummer);
  expect(meshes.every((m) => !m.visible)).toBe(true);
  for (const activity of [
    ecosystem("winter", weatherAt("clear", 0)),
    ecosystem("summer", weatherAt("rain", 0)),
  ]) {
    update(1300, true, activity);
    expect(meshes.every((m) => !m.visible)).toBe(true);
  }
  update(0, true, clearSummer);
  expect(pose()).toEqual(rest);
  for (const mesh of meshes) {
    expect(mesh.visible).toBe(true);
    mesh.dispose();
    mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();
  }
});
