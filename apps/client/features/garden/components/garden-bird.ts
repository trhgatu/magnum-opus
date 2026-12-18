import * as THREE from "three";

export function birdStroke(elapsed: number, index: number, open: number) {
  const seconds = elapsed * 0.001;
  const beat = seconds * (3.6 + 0.21 * index) * Math.PI * 2 + index;
  const glide = THREE.MathUtils.smoothstep(
    Math.sin(seconds * 2.7 + index),
    0.28,
    0.9,
  );
  const flap = 0.16 + 0.74 * Math.sin(beat) + 0.1 * Math.sin(2 * beat);
  return THREE.MathUtils.lerp(
    -0.18,
    THREE.MathUtils.lerp(flap, 0.13, glide),
    open,
  );
}

// Pivot about the feet between landing and the next takeoff.
export function forage(actor: THREE.Object3D, phase: number) {
  const dip = (center: number) =>
    1 - THREE.MathUtils.smootherstep(Math.abs(phase - center), 0, 0.032);
  const pitch = 0.66 * dip(0.9) + 0.58 * dip(0.968);
  if (pitch === 0) return;
  actor.translateY(-7);
  actor.rotateX(pitch);
  actor.translateY(7);
}

export function birdClock(elapsed: number, index: number) {
  return Math.max(0, elapsed - index * 2100) / (8300 + index * 950);
}

// The two home perches are at least 590 units apart. Keep routes local.
export function birdRoute(
  home: THREE.Vector3,
  sites: readonly THREE.Vector3[],
  feedingStop?: THREE.Vector3,
) {
  const route = [home];
  if (feedingStop) route.push(feedingStop);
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
  const clock = birdClock(elapsed, index);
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
