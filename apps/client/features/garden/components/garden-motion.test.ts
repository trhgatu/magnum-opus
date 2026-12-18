import * as THREE from "three";
import { expect, it } from "vitest";
import { batchTrees } from "./garden-batches";
import { gardenClock, resolutionScale } from "./garden-motion";

it.each([
  [true, 30],
  [false, 60],
] as const)(
  "keeps simulation time at the target cadence (compact %s)",
  (compact, fps) => {
    const clock = gardenClock(compact);
    const ticks = Array.from({ length: 1201 }, (_, i) =>
      clock.tick((i * 1000) / 120, false),
    ).filter((t) => t !== undefined);
    expect(ticks).toHaveLength(10 * fps + 1);
    expect(ticks.at(-1)).toBeCloseTo(10000);
    expect(clock.tick(10004, true)).toBeCloseTo(10004);
    clock.suspend();
    expect(clock.tick(50000, true)).toBeCloseTo(10004);
  },
);

it("responds to repeated frame drops without carrying pressure across pauses", () => {
  const scale = resolutionScale(false, 2);
  for (const delta of [
    34, 34, 34, 34, 34, 34, 34, 0, 34, 17, 17, 17, 17, 17, 17, 17,
  ]) {
    expect(scale(delta)).toBe(2);
  }
  for (const delta of [34, 34, 34, 17, 34, 34, 34])
    expect(scale(delta)).toBe(2);
  expect(scale(17)).toBe(1.75);
});

it("reacts early to sustained stalls but resets the streak after a pause or recovery", () => {
  const scale = resolutionScale(true, 1.25);
  for (const delta of [140, 135, 0, 180, 170, 33, 155, 130])
    expect(scale(delta)).toBe(1.25);
  expect(scale(125)).toBe(1);
  expect(scale(130)).toBe(1);
  expect(scale(130)).toBe(1);
  expect(scale(130)).toBe(0.75);
  for (let i = 0; i < 12; i++) expect(scale(200)).toBe(0.75);
});

it("ignores isolated stalls and slowly restores the pixel ratio", () => {
  const scale = resolutionScale(true, 1.25);
  expect(scale(800)).toBe(1.25);
  expect(scale(33)).toBe(1.25);
  for (let i = 0; i < 24; i++) scale(60);
  expect(scale(0)).toBe(0.75);
  for (let i = 0; i < 150; i++) scale(33);
  expect(scale(0)).toBe(1);
  for (let i = 0; i < 450; i++) scale(33);
  expect(scale(0)).toBe(1.25);
});

it("batches nearby trees preserving transform, instance tint and shadow settings", () => {
  const scene = new THREE.Scene();
  const geo = new THREE.BoxGeometry();
  const mat = new THREE.MeshBasicMaterial();
  const groups = [0, 50, 900].map((x) => {
    const group = new THREE.Group();
    group.position.x = x;
    const mesh = new THREE.InstancedMesh(geo, mat, 1);
    mesh.scale.setScalar(2);
    mesh.castShadow = true;
    mesh.setMatrixAt(0, new THREE.Matrix4().makeTranslation(1, 0, 0));
    mesh.setColorAt(0, new THREE.Color(x / 1000, 1, 0));
    group.add(mesh);
    scene.add(group);
    return group;
  });
  batchTrees(scene, groups);
  const batch = scene.children.find((o) => o instanceof THREE.InstancedMesh)!;
  expect(batch.count).toBe(2);
  expect(batch.castShadow).toBe(true);
  const matrix = new THREE.Matrix4();
  batch.getMatrixAt(1, matrix);
  expect(matrix.elements[12]).toBe(52);
  const color = new THREE.Color();
  batch.getColorAt(1, color);
  expect(color.r).toBeCloseTo(0.05);
  expect(groups[2]!.children).toHaveLength(1);
});
