import { paintBeds, type GardenPlot } from "./garden-habit-details";
import * as THREE from "three";
import { terrainPixel, terrainWidth } from "./garden-lighting";
import type { Footprint } from "./garden-meadow";

export function fallenDebris(
  tree: Footprint,
  obstacles: Footprint[],
  count: number,
) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + tree.x;
    const r = 24 + ((i * 31 + Math.abs(tree.z)) % 56);
    const x = tree.x + Math.sin(a) * r,
      z = tree.z + Math.cos(a) * r;
    if (
      obstacles.some(
        (o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.radius + 9) ** 2,
      )
    )
      continue;
    result.push({ x, z, a, twig: i % 10 === 0 });
  }
  return result;
}

// An independent color layer preserves the fine, repeating bump and roughness detail.
export function soilMap(
  steps: Footprint[],
  trees: GardenPlot[],
  compact: boolean,
  random: () => number,
) {
  const size = compact ? 512 : 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fafae7";
  ctx.fillRect(0, 0, size, size);
  function wash(x: number, z: number, r: number, color: string) {
    const [u, v] = terrainPixel(x * 2, z * 2, size);
    const radius = (r * size * 2) / terrainWidth;
    const gradient = ctx.createRadialGradient(u, v, 0, u, v, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(u - radius, v - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 1200; i++) {
    const x = random() * 2840 - 1420,
      z = random() * 2840 - 1420;
    wash(x, z, 20 + random() * 98, i % 3 ? "#a6ac6e52" : "#efc89073");
  }
  paintBeds(ctx, trees);
  for (const { x, z } of steps) wash(x, z, 41 + random() * 13, "#ffa866d3");
  for (const { x, z } of trees) wash(x, z, 90, "#a75531f2");
  // Break up the broad washes with a small, repeating layer of soil grains.
  const grit = document.createElement("canvas");
  grit.width = grit.height = 128;
  const tile = grit.getContext("2d")!;
  const pixels = tile.createImageData(128, 128);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = Math.floor(164 + random() * 92);
    pixels.data.set([value, value, value, 255], i);
  }
  tile.putImageData(pixels, 0, 0);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = ctx.createPattern(grit, "repeat")!;
  ctx.fillRect(0, 0, size, size);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(2, 2);
  map.offset.set(-0.5, -0.5);
  return map;
}

// A low, bevelled stone with moss on its perimeter. Its local Z axis follows the path.
export function pavingStone() {
  const g = new THREE.CylinderGeometry(0.87, 1, 1, 18, 3, false);
  const p = g.getAttribute("position");
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = p.getY(i);
    const factor =
      0.92 + 0.055 * Math.sin(5 * x + 3 * z) + 0.04 * Math.cos(7 * z - 2 * x);
    const moss = THREE.MathUtils.smoothstep(
      0.5 - y + 0.28 * Math.sin(x * 6 + z * 4),
      0.13,
      0.82,
    );
    const tint = new THREE.Color(0xfdfbf4).lerp(
      new THREE.Color(0x628241),
      moss,
    );
    colors.push(...tint.toArray());
    p.setXYZ(i, x * factor, y + 0.07 * Math.sin(x * 4 + z * 2), z * factor);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

// Bake small plants into one mesh per species for instancing across the clearing.
function cluster() {
  const positions: number[] = [],
    colors: number[] = [];
  function triangle(
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    color: number,
  ) {
    const shade = new THREE.Color(color);
    for (const v of [a, b, c]) {
      positions.push(v.x, v.y, v.z);
      colors.push(shade.r, shade.g, shade.b);
    }
  }
  function finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }
  return { triangle, finish };
}

function radial(angle: number, distance: number, height: number, side = 0) {
  return new THREE.Vector3(
    Math.sin(angle) * distance + Math.cos(angle) * side,
    height,
    Math.cos(angle) * distance - Math.sin(angle) * side,
  );
}

export function fern() {
  const { triangle, finish } = cluster();
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      length = 0.65 + 0.05 * i;
    const point = (t: number, side = 0) =>
      radial(a, t * length, 1.8 * t - 1.45 * t * t, side);
    for (let j = 0; j < 7; j++) {
      const t = j / 7,
        next = (j + 1) / 7;
      const left = point(t, -0.017),
        right = point(t, 0.017);
      triangle(left, right, point(next, -0.017), 0x8da637);
      triangle(right, point(next, -0.017), point(next, 0.017), 0x8da637);
      for (const s of [-1, 1]) {
        const width = s * (0.055 + 0.13 * Math.sin(Math.PI * t));
        triangle(
          point(t),
          point(next),
          point(next + 0.09, width),
          j % 2 ? 0x619236 : 0x42762e,
        );
      }
    }
  }
  return finish();
}

export function wildflower(petals: number) {
  const { triangle, finish } = cluster();
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    const center = radial(a, 0, 0),
      tip = radial(a, 1, 0.28);
    const l = radial(a, 0.58, 0.17, -1.5 / petals),
      r = radial(a, 0.58, 0.17, 1.5 / petals);
    triangle(center, l, tip, 0xfff9dc);
    triangle(center, tip, r, 0xffefd1);
    triangle(
      radial(a, 0, 0.29),
      radial(a, 0.34, 0.09),
      radial(a + (Math.PI * 2) / petals, 0.34, 0.09),
      0xffac1d,
    );
  }
  return finish();
}

export function mushroom() {
  const { triangle, finish } = cluster();
  const profile = [
    [0.18, -0.07],
    [0.12, 0.65],
    [0.62, 0.59],
    [0.46, 0.88],
    [0, 1],
  ] as const;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      b = ((i + 1) * Math.PI) / 6;
    for (let j = 1; j < profile.length; j++) {
      const [r, y] = profile[j - 1]!,
        [s, h] = profile[j]!;
      const color = [0xffe8bf, 0xc2906c, 0xb64e1d, 0xe4933a][j - 1]!;
      triangle(radial(a, r, y), radial(b, r, y), radial(a, s, h), color);
      if (s) triangle(radial(b, r, y), radial(b, s, h), radial(a, s, h), color);
    }
  }
  return finish();
}
