import * as THREE from "three";
import { expect, it } from "vitest";
import { beeRoutes, visitBloom } from "./garden-bee";
import { ecosystem } from "./garden-ecosystem";
import { weatherAt } from "./garden-weather";
import { wildlife } from "./garden-wildlife";

const point = (x: number, z = 0) => new THREE.Vector3(x, 22, z);
it("reserves butterfly patches and limits disjoint pairs on each screen size", () => {
  const flowers = [-500, -250, 0, 250, 500].flatMap((x) =>
    [0, 260].flatMap((z) => [point(x, z), point(x + 40, z)]),
  );
  for (const compact of [true, false]) {
    const pairs = beeRoutes(flowers, [point(0)], compact);
    expect(pairs).toHaveLength(compact ? 3 : 6);
    expect(new Set(pairs.flat()).size).toBe(2 * pairs.length);
    for (const p of pairs.flat())
      expect(Math.hypot(p.x, p.z)).toBeGreaterThan(88);
  }
  expect(beeRoutes([point(0)], [], false)).toEqual([]);
});

it("hovers before landing and turns around the flower without a jump", () => {
  const route: [THREE.Vector3, THREE.Vector3] = [point(0), point(50)];
  const actor = new THREE.Object3D();
  expect(visitBloom(route, 1700, 0, actor)).toBe(1);
  expect(actor.position.y).toBeGreaterThan(30);
  for (const ms of [0, 2500, 2900, 3200, 6400]) {
    expect(visitBloom(route, ms, 0, actor)).toBe(0);
    const head = actor.localToWorld(new THREE.Vector3(0, 0, 2.8));
    expect(
      head.distanceTo(route[ms === 0 || ms === 6400 ? 0 : 1]),
    ).toBeLessThan(1e-5);
  }
});

it("freezes, shelters and resets the two bee batches", () => {
  const scene = new THREE.Scene();
  const resources = new Set<{ dispose: () => void }>();
  const update = wildlife(
    scene,
    (item) => {
      resources.add(item);
      return item;
    },
    [point(0), point(105), point(146)],
    [],
    null,
    false,
  );
  const body = scene.getObjectByName(
    "garden-bee-bodies",
  ) as THREE.InstancedMesh;
  const wings = scene.getObjectByName(
    "garden-bee-wings",
  ) as THREE.InstancedMesh;
  expect(body.count).toBe(1);
  expect(wings.count).toBe(2);
  update(0, false);
  const rest = body.instanceMatrix.array.slice();
  update(1300, false);
  expect(body.instanceMatrix.array).not.toEqual(rest);
  const pose = wings.instanceMatrix.array.slice();
  update(1300, false);
  expect(wings.instanceMatrix.array).toEqual(pose);
  update(1400, true);
  expect(body.visible || wings.visible).toBe(false);
  for (const weather of [
    ecosystem("winter", weatherAt("clear", 0)),
    ecosystem("summer", weatherAt("rain", 0)),
  ]) {
    update(1600, false, weather);
    expect(body.visible || wings.visible).toBe(false);
  }
  update(0, false);
  expect(body.visible && wings.visible).toBe(true);
  expect(body.instanceMatrix.array).toEqual(rest);
  for (const mesh of scene.children as THREE.InstancedMesh[]) mesh.dispose();
  for (const item of resources) item.dispose();
});
