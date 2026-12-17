import { ecosystem, clearSummer } from "./garden-ecosystem";
import { weatherAt } from "./garden-weather";
import { birdStroke, forage, birdRoute, moveBird } from "./garden-bird";
import { patrolPond } from "./garden-dragonfly";
import { butterflyStroke, nectarRoute, visitFlower } from "./garden-butterfly";
import { it, expect, describe } from "vitest";
import * as THREE from "three";
import { flight, wildlife, wildlifeAnchors } from "./garden-wildlife";
import { swim } from "./garden-pond";

describe("garden wildlife", () => {
  it("keeps the feet anchored through two pecks and returns upright", () => {
    const actor = new THREE.Object3D();
    const foot = new THREE.Vector3(0, -7, 0);
    for (const phase of [0, 0.8, 0.9, 0.935, 0.968, 1]) {
      actor.position.set(12, 83, 27);
      actor.rotation.set(0, 1.2, 0, "YXZ");
      forage(actor, phase);
      expect(
        actor
          .localToWorld(foot.clone())
          .distanceTo(new THREE.Vector3(12, 76, 27)),
      ).toBeLessThan(1e-6);
      const bill = actor.localToWorld(new THREE.Vector3(0, 3.5, 14));
      if (phase === 0.9 || phase === 0.968) expect(bill.y).toBeLessThan(78);
      else expect(bill.y).toBeCloseTo(86.5);
    }
  });

  it("glides between wing beats and holds folded wings on a perch", () => {
    const strokes = Array.from({ length: 200 }, (_, i) =>
      birdStroke(i * 10, 0, 1),
    );
    expect(Math.min(...strokes)).toBeLessThan(-0.5);
    expect(Math.max(...strokes)).toBeGreaterThan(0.85);
    expect(
      strokes.filter((angle) => Math.abs(angle - 0.13) < 1e-6).length,
    ).toBeGreaterThan(10);
    expect(birdStroke(0, 0, 0)).toBe(birdStroke(1500, 1, 0));
  });
  it("alternates flapping with short glides and folds the wings on landing", () => {
    const beats = Array.from({ length: 200 }, (_, i) =>
      butterflyStroke(i * 10, 0, 1),
    );
    expect(Math.min(...beats)).toBeLessThan(0);
    expect(Math.max(...beats)).toBeGreaterThan(1);
    expect(
      beats.filter((angle) => Math.abs(angle - 0.17) < 1e-6).length,
    ).toBeGreaterThan(5);
    for (let i = 0; i < beats.length; i++) {
      const rest = butterflyStroke(i * 10, 0, 0);
      expect(rest).toBeGreaterThan(0.6);
      expect(rest).toBeLessThan(1.05);
    }
  });
  it("faces along the curved nectar route in flight", () => {
    const actor = new THREE.Object3D();
    const route = [new THREE.Vector3(), new THREE.Vector3(45, 5, 30)];
    for (const time of [900, 1300, 1700]) {
      visitFlower(route, time - 1, 0, actor);
      const before = actor.position.clone();
      visitFlower(route, time + 1, 0, actor);
      const tangent = actor.position.clone().sub(before).setY(0).normalize();
      expect(visitFlower(route, time, 0, actor)).toBe(1);
      const forward = actor
        .getWorldDirection(new THREE.Vector3())
        .setY(0)
        .normalize();
      expect(forward.dot(tangent)).toBeGreaterThan(0.999);
    }
  });
  it("blends insect activity and night glow with automatic rain", () => {
    const drizzle = ecosystem("summer", weatherAt("auto", 82500));
    const rain = ecosystem("summer", weatherAt("rain", 0));
    expect(drizzle.butterflyScale).toBeLessThan(drizzle.dragonflyScale);
    expect(drizzle.butterflyScale).toBeGreaterThan(0);
    expect(drizzle.glow).toBeLessThan(clearSummer.glow);
    expect(rain.glow).toBeLessThan(drizzle.glow);
    expect(rain.glow).toBeGreaterThan(0);
    expect(ecosystem("autumn", weatherAt("mist", 0)).bird).toBeLessThan(
      clearSummer.bird,
    );
  });
  it("lands a flying bird in rain, waits and resumes without teleporting", () => {
    const scene = new THREE.Scene();
    const update = wildlife(
      scene,
      (x) => x,
      [new THREE.Vector3()],
      [new THREE.Vector3(), new THREE.Vector3(160, 10, 0)],
      { x: 0, z: 0, radius: 130 },
      false,
    );
    const rain = ecosystem("summer", weatherAt("rain", 0));
    const bird = scene.getObjectByName(
      "garden-bird-bodies",
    ) as THREE.InstancedMesh;
    const pose = () => bird.instanceMatrix.array.slice();
    update(3600, false);
    const airborne = pose();
    update(3600, false, rain);
    expect(pose()).toEqual(airborne);
    expect(scene.children.filter((m) => m.visible)).toHaveLength(2);
    for (let t = 3700; t <= 8000; t += 100) update(t, false, rain);
    const resting = pose();
    expect(resting[12]).toBeCloseTo(160);
    expect(resting[13]).toBeCloseTo(10);
    update(18000, false, rain);
    expect(pose()).toEqual(resting);
    update(18000, false);
    expect(pose()).toEqual(resting);
    expect(scene.children.filter((m) => m.visible)).toHaveLength(6);
    update(23000, false);
    expect(pose()[13]).toBeGreaterThan(10);
    update(0, false);
    expect(pose()[12]).toBe(0);
    for (const m of scene.children as THREE.InstancedMesh[]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
  });
  it("takes off, lands on a distinct perch and folds both wings", () => {
    const home = new THREE.Vector3(0, 98, 0),
      rock = new THREE.Vector3(180, 18, 50);
    const route = birdRoute(home, [
      home,
      new THREE.Vector3(8, 90, 0),
      rock,
      new THREE.Vector3(500, 0, 0),
    ]);
    expect(route).toEqual([home, rock]);
    expect(birdRoute(home, [home])).toEqual([home]);
    const actor = new THREE.Object3D();
    expect(moveBird(route, 0, 0, actor)).toBe(0);
    expect(actor.position.equals(home)).toBe(true);
    expect(moveBird(route, 3652, 0, actor)).toBe(1);
    expect(actor.position.y).toBeGreaterThan(home.y);
    for (const time of [6200, 8300, 9100]) {
      expect(moveBird(route, time, 0, actor)).toBe(0);
      expect(actor.position.equals(rock)).toBe(true);
    }
    moveBird(route, 16600, 0, actor);
    expect(actor.position.equals(home)).toBe(true);
  });
  it("keeps one winter bird, hides insects and restores the flock in spring", () => {
    const scene = new THREE.Scene();
    const update = wildlife(
      scene,
      (x) => x,
      [new THREE.Vector3()],
      [new THREE.Vector3(), new THREE.Vector3(660, 0, 0)],
      { x: 0, z: 0, radius: 130 },
      false,
    );
    const visible = () =>
      scene.children
        .filter((m) => m.visible)
        .map((m) => (m as THREE.InstancedMesh).count);
    const winter = ecosystem("winter", weatherAt("clear", 0));
    update(0, false, winter);
    expect(visible()).toEqual([1, 2]);
    update(100, true, winter);
    expect(visible()).toEqual([]);
    update(0, false, ecosystem("spring", weatherAt("clear", 0)));
    expect(visible()).toEqual([1, 2, 2, 4, 2, 4]);
    for (const m of scene.children as THREE.InstancedMesh[]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
  });
  it.each(["bird", "butterfly"] as const)(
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
  it.each([130, 165, 202])(
    "keeps dragonflies in separate patrols above a pond of radius %i",
    (radius) => {
      const actor = new THREE.Object3D();
      for (const i of [0, 1]) {
        const side = i ? 1 : -1;
        const center = new THREE.Vector3(side * radius * 0.34, 19, 0);
        let hovering = false,
          darting = false;
        for (let ms = 0; ms < 22000; ms += 40) {
          const speed = patrolPond(center, radius, ms, i, actor);
          const { x, y, z } = actor.position;
          expect(Math.hypot(x, z / 0.69) + 16).toBeLessThan(radius * 0.73);
          expect(side * x).toBeGreaterThan(16);
          expect(y).toBeGreaterThan(5);
          hovering ||= speed === 0;
          darting ||= speed > 0.95;
        }
        expect(hovering && darting).toBe(true);
      }
    },
  );
  it("turns smoothly across patrol boundaries", () => {
    const actor = new THREE.Object3D();
    const center = new THREE.Vector3();
    for (let leg = 1; leg <= 5; leg++) {
      patrolPond(center, 130, 1850 * leg - 0.1, 0, actor);
      const before = actor.quaternion.clone();
      const point = actor.position.clone();
      patrolPond(center, 130, 1850 * leg, 0, actor);
      expect(before.angleTo(actor.quaternion)).toBeLessThan(0.001);
      expect(actor.position.distanceTo(point)).toBeLessThan(0.01);
    }
  });
  it("limits visitors to separated flowers or perches", () => {
    const points = [0, 1, 120, 270, 900].map((x) => new THREE.Vector3(x, 0, 0));
    expect(wildlifeAnchors(points, 2, 90)).toEqual([points[0], points[2]]);
    expect(wildlifeAnchors(points, 6, 90)).toHaveLength(3);
  });
  it("picks distinct nearby blooms without sharing a neighboring patch", () => {
    const home = new THREE.Vector3();
    const flowers = [
      home,
      new THREE.Vector3(1, 45, 0),
      new THREE.Vector3(100, 0, 0),
      new THREE.Vector3(45, 3, 0),
      new THREE.Vector3(0, 2, 60),
      new THREE.Vector3(-70, 0, 0),
      new THREE.Vector3(0, 0, -70),
    ];
    expect(nectarRoute(home, flowers)).toEqual([home, ...flowers.slice(3, 6)]);
    expect(nectarRoute(home, flowers.slice(0, 3))).toEqual([home]);
  });
  it("lands, rests and starts the next leg without a jump", () => {
    const actor = new THREE.Object3D();
    const route = [
      new THREE.Vector3(),
      new THREE.Vector3(50, 5, 0),
      new THREE.Vector3(0, 4, 50),
    ];
    expect(visitFlower(route, 1200, 0, actor)).toBe(1);
    expect(actor.position.y).toBeGreaterThan(15);
    for (const time of [3500, 4299, 4300]) {
      expect(visitFlower(route, time, 0, actor)).toBe(0);
      expect(actor.position.toArray()).toEqual([50, 5, 0]);
    }
    visitFlower(route, 4301, 0, actor);
    expect(actor.position.distanceTo(route[1]!)).toBeLessThan(0.001);
    visitFlower(route, 8600, 0, actor);
    expect(actor.position.equals(route[2]!)).toBe(true);
    visitFlower(route, 12900, 0, actor);
    expect(actor.position.length()).toBe(0);
  });
  it("freezes wings and bodies at fixed time and perches at reduced-motion time zero", () => {
    const scene = new THREE.Scene();
    const home = new THREE.Vector3(1, 2, 3);
    const update = wildlife(
      scene,
      (x) => x,
      [home, new THREE.Vector3(60, 3, 0), new THREE.Vector3(290, 4, 0)],
      [],
      null,
      true,
    );
    const meshes = scene.children as THREE.InstancedMesh[];
    expect(meshes).toHaveLength(2);
    update(1100, false);
    const frames = meshes.map((m) => m.instanceMatrix.array.slice());
    update(1100, false);
    meshes.forEach((m, i) => expect(m.instanceMatrix.array).toEqual(frames[i]));
    update(0, false);
    const pose = new THREE.Matrix4();
    meshes[0]!.getMatrixAt(0, pose);
    expect(new THREE.Vector3().setFromMatrixPosition(pose)).toEqual(home);
    meshes[0]!.getMatrixAt(1, pose);
    expect(new THREE.Vector3().setFromMatrixPosition(pose).toArray()).toEqual([
      290, 4, 0,
    ]);
    expect(meshes[1]!.instanceMatrix.array).not.toEqual(frames[1]);
    for (const m of meshes) {
      m.geometry.dispose();
      m.dispose();
    }
    (meshes[0]!.material as THREE.Material).dispose();
    const wingMaterial = meshes[1]!.material as THREE.MeshStandardMaterial;
    expect(wingMaterial.map?.generateMipmaps).toBe(true);
    wingMaterial.map?.dispose();
    wingMaterial.dispose();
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
