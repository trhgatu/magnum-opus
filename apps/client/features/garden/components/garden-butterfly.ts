import * as THREE from "three";

// Home flowers are at least 175 units apart. Keep each visitor in its own patch.
export function nectarRoute(
  home: THREE.Vector3,
  flowers: readonly THREE.Vector3[],
) {
  const route = [home];
  for (const flower of flowers) {
    if (Math.hypot(flower.x - home.x, flower.z - home.z) > 80) continue;
    if (route.some((p) => Math.hypot(flower.x - p.x, flower.z - p.z) < 32))
      continue;
    route.push(flower);
    if (route.length === 4) break;
  }
  return route;
}

// Write directly to the pooled actor. A leg includes a pause at the destination.
export function visitFlower(
  route: readonly THREE.Vector3[],
  elapsed: number,
  index: number,
  actor: THREE.Object3D,
) {
  const clock =
    Math.max(0, elapsed - index * 310) / (4300 + ((index * 379) % 1500));
  const leg = Math.floor(clock);
  const from = route[leg % route.length]!;
  const to = route[(leg + 1) % route.length]!;
  const t = THREE.MathUtils.smootherstep(
    clock - leg,
    0,
    0.62 + 0.08 * Math.sin(index + leg),
  );
  const arc = 4 * t * (1 - t);
  const dx = to.x - from.x,
    dz = to.z - from.z;
  const bend = 0.19 * Math.sin(leg * 2.4 + index + 1);
  const flutter = t * Math.PI * 4 + index;
  actor.position.lerpVectors(from, to, t);
  actor.position.x += arc * bend * dz;
  actor.position.z -= arc * bend * dx;
  actor.position.y +=
    arc * (19 + Math.hypot(dx, dz) * 0.14 + 4 * Math.sin(flutter));
  const active = THREE.MathUtils.smoothstep(arc, 0, 0.38);
  const rest = index * 2.4 + 0.5;
  const heading = Math.atan2(dx, dz) - rest;
  actor.rotation.set(
    -0.16 * active * Math.cos(flutter),
    rest +
      active *
        (Math.atan2(Math.sin(heading), Math.cos(heading)) +
          Math.atan(4 * bend * (1 - 2 * t))),
    -active * bend,
    "YXZ",
  );
  return active;
}
