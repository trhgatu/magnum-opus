import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Ecosystem } from "./garden-ecosystem";
import type { WildlifeInteractions } from "./garden-interactions";

type Pair = [THREE.Vector3, THREE.Vector3];

export function beeRoutes(
  flowers: THREE.Vector3[],
  butterflies: THREE.Vector3[],
  compact: boolean,
  sharedBlooms: readonly THREE.Vector3[] = [],
) {
  const sites = flowers.filter(
    (p) =>
      Math.hypot(p.x, p.z) < 800 &&
      butterflies.every((b) => Math.hypot(b.x - p.x, b.z - p.z) > 88),
  );
  sites.sort((a, b) => a.lengthSq() - b.lengthSq());
  const routes: Pair[] = [];
  const nearby = (home: THREE.Vector3, p: THREE.Vector3) => {
    const d = home.distanceToSquared(p);
    return d > 26 ** 2 && d < 94 ** 2;
  };
  // Reserve one shared stop; the other bees keep their independent patches.
  for (const home of sites) {
    const shared = sharedBlooms.find((p) => nearby(home, p));
    if (shared) {
      routes.push([home, shared]);
      break;
    }
  }
  for (const home of sites) {
    if (routes.some(([p]) => home.distanceToSquared(p) < 210 ** 2)) continue;
    const target = sites.find((p) => nearby(home, p));
    if (!target) continue;
    routes.push([home, target]);
    if (routes.length === (compact ? 3 : 6)) break;
  }
  return routes;
}

// A short dart, a hovering approach and a longer stop for nectar.
export function visitBloom(
  [a, b]: Pair,
  time: number,
  index: number,
  actor: THREE.Object3D,
) {
  const clock = Math.max(0, time - index * 460) / (3200 + index * 113);
  const leg = Math.floor(clock),
    phase = clock - leg;
  const t = THREE.MathUtils.smootherstep(phase, 0.12, 0.52);
  const lift =
    THREE.MathUtils.smootherstep(phase, 0.04, 0.24) *
    (1 - THREE.MathUtils.smootherstep(phase, 0.56, 0.72));
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const turn = THREE.MathUtils.smootherstep(phase, 0.79, 0.99);
  const yaw = Math.atan2(dx, dz) + Math.PI * ((leg % 2) + turn);
  const sweep = lift * (0.1 * Math.sin(phase * 10 + index));
  actor.position.lerpVectors(a, b, leg % 2 ? 1 - t : t);
  actor.position.x += dz * sweep;
  actor.position.z -= dx * sweep;
  actor.position.y += lift * (12 + 2 * Math.sin(phase * 27 + index));
  actor.rotation.set(
    0.34 - 0.29 * lift,
    yaw,
    0.23 * lift * Math.cos(phase * 10 + index),
    "YXZ",
  );
  // Keep the head over the nectar as the abdomen swings around for departure.
  actor.translateZ(-2.8 * (1 - lift));
  return lift;
}

function beeBody() {
  const parts: THREE.BufferGeometry[] = [];
  function oval(
    x: number,
    y: number,
    z: number,
    r: number,
    length: number,
    color: number,
    striped = false,
  ) {
    const g = new THREE.SphereGeometry(1, 10, striped ? 16 : 6);
    const p = g.getAttribute("position");
    const colors: number[] = [];
    const tint = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const dark =
        striped && (Math.cos(p.getY(i) * 9) > 0.15 || p.getY(i) < -0.8);
      tint.setHex(dark ? 0x261b11 : color);
      colors.push(tint.r, tint.g, tint.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.scale(r, length, r)
      .rotateX(Math.PI / 2)
      .translate(x, y, z);
    parts.push(g);
  }
  oval(0, 0, -1.9, 1.64, 2.95, 0xffbc16, true);
  oval(0, 0.2, 0.8, 1.7, 1.85, 0xc88118);
  oval(0, 0, 2.8, 1.26, 1.15, 0x241911);
  for (const side of [-1, 1]) {
    oval(side * 0.93, 0.2, 3.18, 0.46, 0.58, 0x090c13);
    oval(side * 0.78, 0.64, 4.12, 0.1, 0.94, 0x23160e);
  }
  const geometry = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return geometry;
}

export function pollinators(
  scene: THREE.Scene,
  keep: <T extends { dispose: () => void }>(item: T) => T,
  routes: Pair[],
  interactions: WildlifeInteractions,
  view?: THREE.Frustum,
) {
  if (!routes.length) return;
  const bodies = new THREE.InstancedMesh(
    keep(beeBody()),
    keep(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 }),
    ),
    routes.length,
  );
  const wing = keep(new THREE.SphereGeometry(1, 10, 5));
  wing.scale(3.4, 0.085, 1.52).translate(3.35, 0, 0).rotateY(0.47);
  const wings = new THREE.InstancedMesh(
    wing,
    keep(
      new THREE.MeshStandardMaterial({
        color: 0xccefff,
        transparent: true,
        opacity: 0.48,
        roughness: 0.24,
        depthWrite: false,
      }),
    ),
    2 * routes.length,
  );
  bodies.name = "garden-bee-bodies";
  wings.name = "garden-bee-wings";
  for (const mesh of [bodies, wings]) {
    mesh.layers.set(1);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  const actor = new THREE.Object3D(),
    joint = new THREE.Object3D();
  const bounds = new THREE.Sphere(actor.position, 10);
  const clocks = routes.map(() => ({
    time: 0,
    waiting: false,
    respond: interactions.register("bee"),
  }));
  let wingTime = 0;
  return (delta: number, dark: boolean, activity: Ecosystem) => {
    if (delta < 0) wingTime = 0;
    if (delta < 0)
      for (const clock of clocks) {
        clock.time = 0;
        clock.waiting = false;
      }
    bodies.visible = wings.visible = !dark && activity.beeScale > 0;
    if (!bodies.visible) {
      for (const clock of clocks) clock.waiting = false;
      return;
    }
    wingTime += Math.max(0, delta) * activity.bee;
    const count = activity.autumn
      ? Math.ceil(routes.length / 2)
      : routes.length;
    bodies.count = 0;
    routes.forEach((route, i) => {
      if (i >= count) return;
      const clock = clocks[i]!;
      if (!clock.waiting) clock.time += Math.max(0, delta) * activity.bee;
      const flight = visitBloom(route, clock.time, i, actor);
      const lift = clock.respond(actor, flight);
      clock.waiting = flight < 0.3 && lift > 0.45;
      if (view && !view.intersectsSphere(bounds)) return;
      const slot = bodies.count++;
      actor.scale.setScalar(activity.beeScale);
      actor.updateMatrix();
      bodies.setMatrixAt(slot, actor.matrix);
      const stroke = 0.21 + lift * 0.74 * Math.sin(wingTime * 0.065 + i);
      for (let k = 0; k < 2; k++) {
        const side = k ? 1 : -1;
        joint.position.set(side * 0.72, 1.35, 0.8);
        joint.rotation.set(0, side * (1 - lift) * 0.83, side * stroke, "YXZ");
        joint.scale.set(side, 1, 1);
        joint.updateMatrix();
        wings.setMatrixAt(2 * slot + k, joint.matrix.premultiply(actor.matrix));
      }
    });
    wings.count = 2 * bodies.count;
    if (bodies.count)
      bodies.instanceMatrix.needsUpdate =
        wings.instanceMatrix.needsUpdate = true;
  };
}
