import * as THREE from "three";

// Both wings sample the same radial veins and cream submarginal spots.
export function butterflyPattern() {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const u = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const t = (x + 0.5) / size;
      const rib = 6 * u + 0.32 * Math.sin(4 * t + 3 * u);
      const vein = Math.abs(rib - Math.round(rib));
      const band = 0.77 + 0.045 * Math.sin(5 * u) + 0.02 * Math.cos(6.28 * rib);
      const spot = Math.hypot((t - band - 0.074) * 1.2, (vein - 0.5) / 6);
      const dark = t > band || t < 0.09 || u < 0.055 || u > 0.945;
      const ink = dark
        ? 1
        : (1 - THREE.MathUtils.smoothstep(vein, 0.012, 0.065)) * 0.8;
      const i = (y * size + x) * 4;
      pixels[i] = 255 - 220 * ink;
      pixels[i + 1] = 195 - 158 * ink;
      pixels[i + 2] = 67 - 23 * ink;
      if (spot < 0.034 && u > 0.06 && u < 0.94) pixels.set([255, 250, 223], i);
      pixels[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function butterflyStroke(
  elapsed: number,
  index: number,
  active: number,
) {
  const seconds = elapsed * 0.001;
  const rhythm =
    seconds * (4.6 + 0.13 * index) * 2 * Math.PI +
    index +
    0.55 * Math.sin(seconds * 6 + index);
  const glide = THREE.MathUtils.smoothstep(
    Math.sin(seconds * 4.1 + index * 2.4),
    0.54,
    0.97,
  );
  const rest = 0.83 + 0.19 * Math.sin(seconds * 2 + index);
  const flap = 0.42 + 0.72 * Math.sin(rhythm) + 0.08 * Math.sin(2 * rhythm);
  return THREE.MathUtils.lerp(
    rest,
    THREE.MathUtils.lerp(flap, 0.17, glide),
    active,
  );
}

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
  // Offset perpendicular to the route and use its derivative for the heading.
  const sweep = bend + 0.036 * Math.sin(flutter);
  const slope =
    4 * (1 - 2 * t) * sweep + arc * 0.036 * 4 * Math.PI * Math.cos(flutter);
  actor.position.lerpVectors(from, to, t);
  actor.position.x += arc * sweep * dz;
  actor.position.z -= arc * sweep * dx;
  actor.position.y +=
    arc * (19 + Math.hypot(dx, dz) * 0.14 + 4 * Math.sin(flutter));
  const active = THREE.MathUtils.smoothstep(arc, 0, 0.38);
  const rest = index * 2.4 + 0.5;
  const heading = Math.atan2(dx, dz) - rest;
  actor.rotation.set(
    -0.16 * active * Math.cos(flutter),
    rest +
      active *
        (Math.atan2(Math.sin(heading), Math.cos(heading)) + Math.atan(slope)),
    -active * (1.6 * bend + 0.08 * Math.sin(flutter)),
    "YXZ",
  );
  return active;
}
