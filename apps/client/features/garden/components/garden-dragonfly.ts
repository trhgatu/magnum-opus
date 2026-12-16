import * as THREE from "three";

// Offsets from each patrol center in pond radii. Heights use scene units.
const stops = [
  [0, 19, 0],
  [0.14, 24, 0.18],
  [-0.17, 9, 0.06],
  [-0.08, 15, -0.25],
  [0.16, 27, -0.09],
] as const;

export function patrolPond(
  center: THREE.Vector3,
  radius: number,
  elapsed: number,
  index: number,
  actor: THREE.Object3D,
) {
  const side = index === 0 ? -1 : 1;
  const clock = elapsed / (1850 + index * 310) + index * 0.43;
  const leg = Math.floor(clock);
  const phase = clock - leg;
  const a = stops[leg % stops.length]!;
  const b = stops[(leg + 1) % stops.length]!;
  const c = stops[(leg + 2) % stops.length]!;
  // Dart, brake, then turn toward the next stop while hovering.
  const t = THREE.MathUtils.smootherstep(phase, 0, 0.46);
  const speed = 4 * t * (1 - t);
  const turn = THREE.MathUtils.smoothstep(phase, 0.65, 0.96);
  const drift = elapsed * 0.005 + index;
  actor.position.set(
    center.x +
      side * radius * THREE.MathUtils.lerp(a[0], b[0], t) +
      Math.sin(drift),
    THREE.MathUtils.lerp(a[1], b[1], t) +
      0.8 * Math.sin(1.7 * drift) -
      3 * speed,
    center.z +
      side * radius * THREE.MathUtils.lerp(a[2], b[2], t) +
      Math.cos(drift),
  );
  const heading = Math.atan2(side * (b[0] - a[0]), side * (b[2] - a[2]));
  const delta =
    Math.atan2(side * (c[0] - b[0]), side * (c[2] - b[2])) - heading;
  const yaw = Math.atan2(Math.sin(delta), Math.cos(delta));
  actor.rotation.set(
    speed * (0.13 - (b[1] - a[1]) * 0.015),
    heading + yaw * turn,
    -0.24 * yaw * turn * (1 - turn),
    "YXZ",
  );
  return speed;
}
