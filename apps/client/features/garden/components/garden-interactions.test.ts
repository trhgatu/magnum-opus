import * as THREE from "three";
import { expect, it } from "vitest";
import { wildlifeInteractions } from "./garden-interactions";
import { wildlife } from "./garden-wildlife";

it("brings a canopy bird to a low flower patch and triggers an escape", () => {
  const scene = new THREE.Scene();
  const resources = new Set<{ dispose: () => void }>();
  const tree = new THREE.Vector3(0, 220, 0),
    rock = new THREE.Vector3(290, 20, 0);
  const flower = new THREE.Vector3(330, 20, 0);
  const update = wildlife(
    scene,
    (item) => {
      resources.add(item);
      return item;
    },
    [flower, new THREE.Vector3(375, 20, 0)],
    [tree, rock],
    null,
    true,
  );
  const body = (kind: string) =>
    (scene.getObjectByName("garden-" + kind + "-bodies") as THREE.InstancedMesh)
      .instanceMatrix.array;
  for (let t = 0; t <= 8200; t += 20) update(t, false);
  // During a peck the torso moves around the stationary foot pivot.
  const feet = new THREE.Vector3(0, -7, 0).applyMatrix4(
    new THREE.Matrix4().fromArray(body("bird")),
  );
  expect(feet.distanceTo(rock.clone().setY(rock.y - 7))).toBeLessThan(0.0001);
  expect(body("butterfly")[13]).toBeGreaterThan(flower.y + 4);
  update(0, false);
  expect(body("butterfly")[13]).toBe(flower.y);
  for (const mesh of scene.children as THREE.InstancedMesh[]) mesh.dispose();
  for (const resource of resources) resource.dispose();
});

it("turns perched birds toward insects and eases butterflies away without moving the perch", () => {
  const scene = wildlifeInteractions();
  const bird = scene.register("bird"),
    butterfly = scene.register("butterfly");
  const actor = new THREE.Object3D();
  function frame(delta: number, flight = 0) {
    scene.begin(delta, false);
    actor.position.set(0, 20, 0);
    actor.rotation.set(0, 0, 0);
    bird(actor, flight);
    expect(actor.position.toArray()).toEqual([0, 20, 0]);
    const yaw = actor.rotation.y;
    actor.position.set(12, 20, 0);
    const lift = butterfly(actor, 0);
    return { yaw, lift, x: actor.position.x, y: actor.position.y };
  }
  const rest = frame(0);
  const response = frame(40);
  expect(response.x).toBeGreaterThan(12);
  expect(response.y).toBeGreaterThan(20);
  expect(response.y).toBeLessThan(26);
  expect(response.lift).toBeGreaterThan(0);
  expect(response.yaw).toBeGreaterThan(0);
  expect(frame(0)).toEqual(response);
  expect(frame(40, 1).yaw).toBe(0);
  expect(frame(-80)).toEqual(rest);
  scene.begin(100, true);
  expect(frame(16)).toEqual(rest);
});

it("lets the bee hover with moving wings until the butterfly leaves their shared flower", () => {
  const scene = new THREE.Scene();
  const resources = new Set<{ dispose: () => void }>();
  const flowers = [0, 50, 120].map((x) => new THREE.Vector3(x, 20, 0));
  const update = wildlife(
    scene,
    (item) => {
      resources.add(item);
      return item;
    },
    flowers,
    [],
    null,
    false,
  );
  const bee = scene.getObjectByName("garden-bee-bodies") as THREE.InstancedMesh;
  const wings = scene.getObjectByName(
    "garden-bee-wings",
  ) as THREE.InstancedMesh;
  const y = () => bee.instanceMatrix.array[13]!;
  for (let t = 0; t <= 3000; t += 20) update(t, false);
  expect(y()).toBeGreaterThan(33);
  const wing = wings.instanceMatrix.array.slice(0, 12);
  update(3040, false);
  expect(wings.instanceMatrix.array.slice(0, 12)).not.toEqual(wing);
  let landed = false;
  for (let t = 3060; t < 8500; t += 20) {
    update(t, false);
    if (y() < 22 && Math.abs(bee.instanceMatrix.array[12]! - 50) < 5)
      landed = true;
  }
  expect(landed).toBe(true);
  update(0, false);
  expect(y()).toBeLessThan(22);
  for (const mesh of scene.children as THREE.InstancedMesh[]) mesh.dispose();
  for (const resource of resources) resource.dispose();
});

it("packs visible wings with their bodies and keeps flight clocks running offscreen", () => {
  const view = new THREE.Frustum();
  for (const plane of view.planes) plane.setComponents(1, 0, 0, 10000);
  const edge = view.planes[0]!;
  const resources = new Set<{ dispose: () => void }>();
  function setup(camera?: THREE.Frustum) {
    const scene = new THREE.Scene();
    const update = wildlife(
      scene,
      (item) => {
        resources.add(item);
        return item;
      },
      [0, 50, 120].map((x) => new THREE.Vector3(x, 20, 0)),
      [0, 660].map((x) => new THREE.Vector3(x, 100, 0)),
      null,
      false,
      camera,
    );
    const meshes = scene.children as THREE.InstancedMesh[];
    for (const mesh of meshes) resources.add(mesh);
    return { update, meshes };
  }
  const control = setup(),
    actual = setup(view);
  function frame(t: number) {
    control.update(t, false);
    actual.update(t, false);
  }
  edge.constant = -100;
  frame(0);
  const birds = actual.meshes.find((m) => m.name === "garden-bird-bodies")!;
  expect(birds.count).toBe(1);
  expect(birds.instanceMatrix.array[12]).toBeCloseTo(660);
  expect(actual.meshes.find((m) => m.name === "garden-bird-wings")!.count).toBe(
    2,
  );
  edge.constant = -5;
  frame(0);
  expect(birds.count).toBe(2);
  edge.constant = -2000;
  for (let t = 20; t <= 4000; t += 20) frame(t);
  for (const mesh of actual.meshes) expect(mesh.count).toBe(0);
  edge.constant = 10000;
  frame(4020);
  actual.meshes.forEach((mesh, i) => {
    const expected = control.meshes[i]!;
    expect(mesh.count).toBe(expected.count);
    expect(mesh.instanceMatrix.array).toEqual(expected.instanceMatrix.array);
  });
  for (const resource of resources) resource.dispose();
});
