import * as THREE from "three";
import type { Footprint } from "./garden-meadow";

type Planting = Footprint & {
  kind: "rock" | "shrub";
  height: number;
  yaw: number;
  tint: number;
};
export const clearance = 18;

export function understory(random: () => number, steps: Footprint[]) {
  const items: Planting[] = [];
  // Reserve the widest horizontal extent, including leaves at full sway.
  for (let i = 0; i < 230; i++) {
    const a = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * 1300;
    if (distance < 430) continue;
    const x = Math.cos(a) * distance,
      z = Math.sin(a) * distance;
    const kind = random() < 0.39 ? "rock" : "shrub";
    const radius =
      (distance > 800 ? 34 : 18) + random() * (distance > 800 ? 42 : 21);
    const overlaps = (item: Footprint, gap: number) =>
      (item.x - x) ** 2 + (item.z - z) ** 2 < (radius + item.radius + gap) ** 2;
    if (
      steps.some((s) => overlaps(s, 84)) ||
      items.some((o) => overlaps(o, clearance))
    )
      continue;
    items.push({
      x,
      z,
      radius,
      kind,
      height: radius * ((kind === "rock" ? 0.42 : 0.79) + random() * 0.45),
      yaw: random() * Math.PI * 2,
      tint: 0.76 + random() * 0.41,
    });
  }
  return items;
}

// A worn, asymmetric stone. Moss is part of the surface, including on slopes.
export function weatheredRock(shore = false, distant = false) {
  const geometry = new THREE.SphereGeometry(
    1,
    distant ? 16 : 28,
    distant ? 10 : 18,
  );
  const pos = geometry.getAttribute("position");
  const colors = [];
  const grey = new THREE.Color(0x9d9992),
    green = new THREE.Color(0x738044);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const grain =
      Math.sin(8 * x + 3 * z) * Math.cos(7 * z - 4 * y) +
      0.5 * Math.sin(17 * z + 9 * y + 5 * x);
    const scale = 0.89 + 0.045 * grain + 0.04 * Math.sin(4 * x + 3 * y);
    pos.setXYZ(
      i,
      x * scale,
      Math.tanh(y * 1.5) * 0.94 + 0.09 * x + 0.035 * grain,
      z * scale,
    );
    const waterline = shore
      ? 1 -
        THREE.MathUtils.smoothstep(Math.abs(y - 0.24 + 0.1 * grain), 0.06, 0.36)
      : 0;
    const moss = Math.max(
      waterline,
      THREE.MathUtils.smoothstep(y + 0.32 * grain - 0.28 * x, 0.43, 0.9),
    );
    colors.push(
      ...grey
        .clone()
        .lerp(green, moss)
        .multiplyScalar(0.84 + 0.2 * y + 0.13 * grain)
        .toArray(),
    );
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  // Keep the UV split for minerals, but light both sides of the seam equally.
  const normals = geometry.getAttribute("normal");
  const { widthSegments, heightSegments } = geometry.parameters;
  const normal = new THREE.Vector3(),
    other = new THREE.Vector3();
  for (let row = 1; row < heightSegments; row++) {
    const first = row * (widthSegments + 1),
      last = first + widthSegments;
    normal
      .fromBufferAttribute(normals, first)
      .add(other.fromBufferAttribute(normals, last))
      .normalize();
    normals.setXYZ(first, normal.x, normal.y, normal.z);
    normals.setXYZ(last, normal.x, normal.y, normal.z);
  }
  return geometry;
}

// Fold each leaf along its midrib. Group leaves around shoots of different heights.
export function shrubCrown(random: () => number, compact: boolean) {
  const layers = compact ? 10 : 20;
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const dark = new THREE.Color(0x19462b),
    light = new THREE.Color(0x99b94a);
  for (let shoot = 0; shoot < 24; shoot++) {
    const angle = shoot * 2.39996;
    const r = 0.57 * Math.sqrt(shoot / 24);
    const top = 0.77 - 0.85 * r * r + random() * 0.17;
    for (let j = 0; j < layers; j++) {
      const a = j * 2.39996 + angle;
      const t = j / layers;
      const x = r * Math.cos(angle) + Math.cos(a) * 0.09;
      const z = r * Math.sin(angle) + Math.sin(a) * 0.09;
      const y = top * (0.06 + 0.9 * t);
      const length = 0.13 + 0.11 * random(),
        width = length * ((compact ? 0.46 : 0.31) + 0.14 * random());
      const dx = Math.cos(a) * length,
        dz = Math.sin(a) * length;
      const lift = length * (0.08 + 0.81 * random());
      const shade = dark
        .clone()
        .lerp(light, Math.min(1, y * y + 0.22 * random()));
      const start = positions.length / 3;
      function vertex(u: number, v: number, h: number, brightness: number) {
        positions.push(
          x + dx * u - Math.sin(a) * width * v,
          y + lift * u + h,
          z + dz * u + Math.cos(a) * width * v,
        );
        colors.push(...shade.clone().multiplyScalar(brightness).toArray());
      }
      vertex(0, 0, 0, 0.48);
      vertex(0.48, -1, 0, 0.92);
      vertex(0.52, 0, 0.035, 1.08);
      vertex(0.48, 1, 0, 0.85);
      vertex(1, 0, -0.02, 1.13);
      for (const k of [0, 2, 1, 0, 3, 2, 2, 4, 1, 2, 3, 4])
        indices.push(start + k);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
