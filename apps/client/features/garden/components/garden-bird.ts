import * as THREE from "three";

// The two home perches are at least 590 units apart. Keep routes local.
export function birdRoute(
  home: THREE.Vector3,
  sites: readonly THREE.Vector3[],
) {
  const route = [home];
  for (const p of sites) {
    if (Math.hypot(p.x, p.z) > 850 || home.distanceToSquared(p) > 280 ** 2)
      continue;
    if (route.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 90)) continue;
    route.push(p);
    if (route.length === 3) break;
  }
  return route;
}

export function moveBird(
  route: readonly THREE.Vector3[],
  elapsed: number,
  index: number,
  actor: THREE.Object3D,
) {
  const clock = Math.max(0, elapsed - index * 2100) / (8300 + index * 950);
  const leg = Math.floor(clock);
  const from = route[leg % route.length]!;
  const to = route[(leg + 1) % route.length]!;
  const t = THREE.MathUtils.smootherstep(clock - leg, 0.16, 0.72);
  const lift = 4 * t * (1 - t);
  const open = THREE.MathUtils.smoothstep(lift, 0, 0.25);
  const dx = to.x - from.x,
    dz = to.z - from.z;
  const bend = index ? -0.15 : 0.15;
  actor.position.lerpVectors(from, to, t);
  actor.position.x += dz * bend * lift;
  actor.position.z -= dx * bend * lift;
  actor.position.y += lift * (80 + 0.19 * Math.hypot(dx, dz));
  const rest = 0.5 + index * 2.4 + 0.27 * Math.sin(elapsed * 0.002 + index);
  const heading = Math.atan2(dx, dz) - (0.5 + index * 2.4);
  const yaw =
    Math.atan2(Math.sin(heading), Math.cos(heading)) +
    Math.atan(4 * bend * (1 - 2 * t));
  actor.rotation.set(
    open * 0.32 * (2 * t - 1),
    THREE.MathUtils.lerp(rest, 0.5 + index * 2.4 + yaw, open),
    -bend * lift,
    "YXZ",
  );
  return open;
}
