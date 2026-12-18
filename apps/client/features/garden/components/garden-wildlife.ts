import { clearSummer, type Ecosystem } from "./garden-ecosystem";
import { wildlifeInteractions } from "./garden-interactions";
import { beeRoutes, pollinators } from "./garden-bee";
import {
  birdClock,
  birdStroke,
  forage,
  birdRoute,
  moveBird,
} from "./garden-bird";
import { patrolPond } from "./garden-dragonfly";
import {
  butterflyPattern,
  butterflyStroke,
  nectarRoute,
  visitFlower,
} from "./garden-butterfly";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Footprint } from "./garden-meadow";

type Species = "butterfly" | "bird" | "dragonfly";
type Keep = <T extends { dispose: () => void }>(item: T) => T;
const turn = Math.PI * 2;

// Each excursion starts and ends at its perch. A smooth envelope keeps the
// transition to the idle frame continuous, even with staggered take-offs.
export function flight(
  kind: Exclude<Species, "dragonfly">,
  phase: number,
  index: number,
  target: THREE.Vector3,
) {
  const t = THREE.MathUtils.smoothstep(
    phase,
    (index % 4) * 0.045,
    0.86 + (index % 4) * 0.045,
  );
  const lift = Math.sin(Math.PI * t);
  const a = t * turn;
  const sign = index % 2 ? 1 : -1;
  if (t === 0 || t === 1) return target.set(0, 0, 0);
  if (kind === "bird")
    return target.set(
      sign * 163 * Math.sin(a) * lift,
      lift * (128 + 20 * Math.sin(2 * a)),
      -143 * lift * lift,
    );

  return target.set(
    sign * lift * (41 * Math.sin(a) + 13 * Math.sin(a * 3)),
    lift * (31 + 10 * Math.sin(a * 4)),
    lift * 28 * Math.cos(a),
  );
}

export function wildlifeAnchors(
  points: THREE.Vector3[],
  limit: number,
  gap: number,
) {
  const anchors: THREE.Vector3[] = [];
  for (const p of points) {
    if (
      Math.hypot(p.x, p.z) > 850 ||
      anchors.some((a) => a.distanceToSquared(p) < gap * gap)
    )
      continue;
    anchors.push(p);
    if (anchors.length === limit) break;
  }
  return anchors;
}

function body(kind: Species) {
  const parts: THREE.BufferGeometry[] = [];
  function oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    yaw = 0,
    pitch = 0,
    taper = 0,
  ) {
    const finePart = w < 0.3;
    const shape = new THREE.SphereGeometry(
      1,
      finePart ? 6 : 12,
      finePart ? 4 : 8,
    );
    if (taper) {
      const p = shape.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const radius = 1 - taper * p.getZ(i);
        p.setXY(i, p.getX(i) * radius, p.getY(i) * radius);
      }
      shape.computeVertexNormals();
    }
    shape.scale(w, h, d);
    if (pitch) shape.rotateX(pitch);
    if (yaw) shape.rotateY(yaw);
    shape.translate(x, y, z);
    const c = new THREE.Color(color);
    const rgb = [];
    for (let i = 0; i < shape.getAttribute("position").count; i++)
      rgb.push(c.r, c.g, c.b);
    shape.setAttribute("color", new THREE.Float32BufferAttribute(rgb, 3));
    parts.push(shape);
    return shape;
  }
  if (kind === "bird") {
    const torso = oval(0, 0, 0, 5, 5.35, 9, 0x384968);
    const p = torso.getAttribute("position"),
      plumage = torso.getAttribute("color");
    const amber = new THREE.Color(0xf2ac57),
      tint = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const breast = THREE.MathUtils.smoothstep(
        p.getZ(i) - 1.3 * p.getY(i),
        1,
        7,
      );
      tint.setHex(0x384968).lerp(amber, breast);
      plumage.setXYZ(i, tint.r, tint.g, tint.b);
    }
    oval(0, 4, 6, 4.3, 4.3, 4.6, 0x274054);
    oval(0, 3.5, 11, 1.12, 0.95, 3.3, 0xe1a149, 0, 0.09, 0.91);
    for (const side of [-1, 1]) {
      oval(side * 1.25, 0.3, -10, 1.6, 0.65, 7.6, 0x22334b, -side * 0.12, 0.1);
      oval(side * 3.24, 3.22, 6.8, 1.14, 1.12, 2.1, 0xe5ddbc);
      oval(side * 3.6, 5, 7.6, 0.84, 0.84, 0.84, 0x110f0c);
      oval(side * 4.24, 5.3, 7.94, 0.19, 0.19, 0.19, 0xfff4df);
      oval(side * 1.7, -5.6, -0.18, 0.24, 0.24, 1.64, 0x704321, 0, 1.4);
      for (const toe of [-1, 1])
        oval(
          side * 1.7 + toe * 0.32,
          -7,
          0.6,
          0.15,
          0.16,
          1.45,
          0x985323,
          toe * 0.32,
        );
    }
  } else if (kind === "dragonfly") {
    oval(0, 0, -4, 0.68, 0.67, 10, 0x188abc);
    oval(0, 0, 4, 1.4, 1.2, 3, 0x12c8b0);
    oval(0, 0, 7, 1.95, 1.2, 1.3, 0x103e52);
  } else {
    oval(0, 0, 0, 0.89, 0.81, 5, 0x342014);
    oval(0, 0, 4, 1.1, 1, 1.2, 0x231821);
    for (const side of [-1, 1]) {
      oval(
        side * 1.16,
        0.82,
        6.2,
        0.095,
        0.095,
        2.62,
        0x281c1b,
        side * 0.36,
        -0.29,
      );
      oval(
        side * 2.04,
        1.56,
        8.55,
        0.23,
        0.22,
        0.39,
        0xffb048,
        side * 0.36,
        -0.29,
      );
    }
  }
  const combined = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return combined;
}

// Build a right wing around its shoulder. Mirroring at the joint gives
// the opposite wing an identical stroke without scaling the animal's body.
function wing(kind: Species) {
  const uv: number[] = [];
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const bird = kind === "bird",
    dragon = kind === "dragonfly";
  for (let lobe = 0; lobe < (bird ? 1 : 2); lobe++) {
    const start = positions.length / 3;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const width = Math.sin(Math.PI * t) ** 0.64;
      const span = bird ? 21 : dragon ? 15 : lobe ? 8.7 : 11.6;
      const center = bird
        ? -6 * t * t
        : dragon
          ? 3 + (lobe ? -4 : 3) * t
          : lobe
            ? -1 - 3.8 * t
            : 1 + 5.8 * t * t;
      for (let j = 0; j <= 6; j++) {
        const u = j / 3 - 1;
        const chord = bird ? 5.6 : dragon ? 1.38 : lobe ? 4 : 4.8;
        const butterfly = !bird && !dragon;
        if (butterfly) uv.push(t, j / 6);
        positions.push(
          t *
            span *
            (butterfly
              ? 1 + (0.011 * Math.cos(j * Math.PI) - 0.07 * u * u) * t * t
              : bird
                ? 1 - 0.09 * u * u * t
                : 1),
          0.1 +
            width * (1 - u * u) * (bird ? 2 : 0.82) -
            t * t * (bird ? 2 : 0),
          center +
            (bird && j === 0 && i % 2 === 1 ? -1.35 * width : 0) +
            u *
              chord *
              (butterfly
                ? 0.14 + 0.96 * width + 0.13 * t * t
                : 0.12 + 0.88 * width),
        );
        const edge = i >= 12 || i < 2 || j === 0 || j === 6;
        const color = new THREE.Color(
          bird
            ? edge
              ? 0x233247
              : i === 8
                ? 0xe0d6b4
                : j < 3 && i % 2
                  ? 0x374e70
                  : 0x597ba2
            : dragon
              ? edge
                ? 0x48a4b1
                : 0xd1faff
              : lobe
                ? 0xffba99
                : 0xffffff,
        );
        colors.push(color.r, color.g, color.b);
        if (i && j) {
          const n = start + i * 7 + j;
          indices.push(n - 8, n - 1, n, n - 8, n, n - 7);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  if (uv.length) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function wildlife(
  scene: THREE.Scene,
  keep: Keep,
  flowers: THREE.Vector3[],
  perches: THREE.Vector3[],
  pond: Footprint | null,
  compact: boolean,
  view?: THREE.Frustum,
) {
  const updates: ((
    delta: number,
    dark: boolean,
    activity: Ecosystem,
  ) => void)[] = [];
  const interactions = wildlifeInteractions();
  const birds = wildlifeAnchors(perches, compact ? 1 : 2, 590);
  // A canopy-only route never reaches insects. Prefer one low perch beside
  // a real flower patch, keeping separate stops for the two birds.
  const patches: THREE.Vector3[] = [];
  const stops = birds.map((home) =>
    perches.find((p) => {
      const span = Math.hypot(home.x - p.x, home.z - p.z);
      if (
        p.y > 65 ||
        span < 90 ||
        span > 320 ||
        Math.hypot(p.x, p.z) > 780 ||
        patches.some((f) => f.distanceToSquared(p) < 240 ** 2)
      )
        return false;
      const flower = flowers.find((f) => {
        const d = f.distanceToSquared(p);
        return d > 26 ** 2 && d < 58 ** 2;
      });
      if (!flower) return false;
      patches.push(flower);
      return true;
    }),
  );
  const sharedBlooms: THREE.Vector3[] = [];
  function flock(kind: Species, anchors: THREE.Vector3[]) {
    if (!anchors.length) return;
    const material = keep(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.72,
      }),
    );
    const glass =
      kind === "dragonfly"
        ? keep(
            new THREE.MeshStandardMaterial({
              vertexColors: true,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.68,
              depthWrite: false,
            }),
          )
        : kind === "butterfly"
          ? keep(
              new THREE.MeshStandardMaterial({
                map: keep(butterflyPattern()),
                vertexColors: true,
                side: THREE.DoubleSide,
                roughness: 0.68,
              }),
            )
          : material;
    const bodies = new THREE.InstancedMesh(
      keep(body(kind)),
      material,
      anchors.length,
    );
    const wings = new THREE.InstancedMesh(
      keep(wing(kind)),
      glass,
      anchors.length * 2,
    );
    bodies.name = `garden-${kind}-bodies`;
    wings.name = `garden-${kind}-wings`;
    for (const mesh of [bodies, wings]) {
      mesh.frustumCulled = false;
      mesh.layers.set(1);
      scene.add(mesh);
    }
    const actor = new THREE.Object3D(),
      joint = new THREE.Object3D();
    // Keep the full wingspan in view while the body crosses a screen edge.
    const bounds = new THREE.Sphere(actor.position, kind === "bird" ? 28 : 18);
    const offset = new THREE.Vector3(),
      tangent = new THREE.Vector3();
    const routes =
      kind === "butterfly"
        ? anchors.map((home) => {
            const route = nectarRoute(home, flowers);
            sharedBlooms.push(...route.slice(1));
            return route;
          })
        : kind === "bird"
          ? anchors.map((home, i) => birdRoute(home, perches, stops[i]))
          : undefined;
    const period = kind === "bird" ? 7100 : kind === "dragonfly" ? 2900 : 5300;
    const clocks = anchors.map(() => ({
      time: 0,
      perched: true,
      respond: kind === "dragonfly" ? undefined : interactions.register(kind),
    }));
    updates.push((delta, dark, activity) => {
      const scale =
        kind === "bird"
          ? 1
          : kind === "butterfly"
            ? activity.butterflyScale
            : activity.dragonflyScale;
      const visible = !dark && scale > 0;
      if (delta < 0)
        for (const clock of clocks) {
          clock.time = 0;
          clock.perched = true;
        }
      bodies.visible = wings.visible = visible;
      if (!visible) return;
      const count = activity.winter
        ? 1
        : activity.autumn && kind !== "bird"
          ? Math.ceil(anchors.length * 0.65)
          : anchors.length;
      bodies.count = 0;
      anchors.forEach((origin, i) => {
        if (i >= count) return;
        const clock = clocks[i]!;
        // Finish the current flight before sheltering. Integrate rates so a
        // weather change cannot jump the actor to another point on its path.
        const shelter = kind === "bird" && activity.shelter;
        if (delta > 0 && !(shelter && clock.perched))
          clock.time +=
            (shelter ? Math.min(delta, 250) : delta) * activity[kind];
        const elapsed = clock.time;
        const phase =
          kind !== "dragonfly"
            ? (Math.max(0, elapsed - i * 310) / period) % 1
            : (elapsed / period + i * 0.37) % 1;
        const route = routes?.[i];
        let active: number;
        if (kind === "dragonfly") {
          if (!pond) return;
          active = patrolPond(origin, pond.radius, elapsed, i, actor);
        } else if (route && route.length > 1) {
          active =
            kind === "bird"
              ? moveBird(route, elapsed, i, actor)
              : visitFlower(route, elapsed, i, actor);
        } else {
          flight(kind, phase, i, offset);
          flight(kind, Math.min(1, phase + 0.002), i, tangent).sub(offset);
          actor.position.copy(origin).add(offset);
          active = THREE.MathUtils.smoothstep(
            offset.y,
            0,
            kind === "bird" ? 28 : 9,
          );
          const heading = Math.atan2(tangent.x, tangent.z);
          const rest = i * 2.4 + 0.5;
          const delta = Math.atan2(
            Math.sin(heading - rest),
            Math.cos(heading - rest),
          );
          actor.rotation.set(
            -0.18 * active * Math.cos(phase * turn),
            rest + active * delta,
            0.16 * active * Math.sin(phase * turn * 2 + i),
            "YXZ",
          );
        }
        if (clock.respond) active = clock.respond(actor, active);
        clock.perched = active === 0;
        if (kind === "bird" && clock.perched) {
          const cycle = birdClock(elapsed, i);
          // A single-perch excursion lands later than a route between perches.
          const landed = 0.86 + (i % 4) * 0.045;
          const feedingPhase =
            route && route.length > 1
              ? cycle - Math.floor(cycle)
              : 0.86 + (0.14 * (phase - landed)) / (1 - landed);
          forage(actor, feedingPhase);
        }
        // Advance routes and interactions offscreen, then pack visible poses.
        if (view && !view.intersectsSphere(bounds)) return;
        const slot = bodies.count++;
        actor.scale.setScalar(scale);
        actor.updateMatrix();
        bodies.setMatrixAt(slot, actor.matrix);
        const folded = kind === "bird" ? 1 - active : 0;
        const stroke =
          kind === "bird"
            ? birdStroke(elapsed, i, active)
            : kind === "dragonfly"
              ? 0.1 + (0.23 + 0.12 * active) * Math.sin(turn * phase * 23 + i)
              : butterflyStroke(elapsed, i, active);
        for (let k = 0; k < 2; k++) {
          const side = k ? 1 : -1;
          joint.rotation.set(
            -0.68 * folded,
            side * folded * 1.22,
            side * stroke,
            "YZX",
          );
          joint.scale.set(side * (1 - 0.31 * folded), 1, 1 - 0.35 * folded);
          joint.position.set(
            side * 3.2 * folded,
            kind === "bird" ? 2 : 0.2,
            3 * folded,
          );
          joint.updateMatrix();
          joint.matrix.premultiply(actor.matrix);
          wings.setMatrixAt(slot * 2 + k, joint.matrix);
        }
      });
      wings.count = 2 * bodies.count;
      if (!bodies.count) return;
      bodies.instanceMatrix.needsUpdate =
        wings.instanceMatrix.needsUpdate = true;
    });
  }
  const butterflies = wildlifeAnchors(
    [...patches, ...flowers],
    compact ? 5 : 9,
    175,
  );
  flock("butterfly", butterflies);
  const bees = pollinators(
    scene,
    keep,
    beeRoutes(flowers, butterflies, compact, sharedBlooms),
    interactions,
    view,
  );
  if (bees) updates.push(bees);
  flock("bird", birds);
  if (pond)
    flock(
      "dragonfly",
      [-1, 1].map(
        (side) =>
          new THREE.Vector3(pond.x + side * pond.radius * 0.34, 19, pond.z),
      ),
    );
  let previous = 0;
  return (elapsed: number, dark: boolean, activity = clearSummer) => {
    const delta = elapsed - previous;
    previous = elapsed;
    interactions.begin(delta, dark);
    for (const update of updates) update(delta, dark, activity);
  };
}
