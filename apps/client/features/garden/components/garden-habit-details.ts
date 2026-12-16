import * as THREE from "three";
import type { Footprint } from "./garden-meadow";
import { terrainWidth } from "./garden-lighting";

export type GardenPlot = Footprint & { bedId: string | null; litter: boolean };

// Overlapping lobes share a rim, including around the last incomplete grid row.
export function bedRadius(x: number, z: number, a: number) {
  return 103 + 4 * Math.sin(5 * a + x * 0.016) + 3 * Math.cos(9 * a + z * 0.04);
}
export function paintBeds(ctx: CanvasRenderingContext2D, trees: GardenPlot[]) {
  const size = ctx.canvas.width;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale((2 * size) / terrainWidth, (2 * size) / terrainWidth);
  const beds = new Map<string, GardenPlot[]>();
  for (const tree of trees) {
    if (!tree.bedId) continue;
    const members = beds.get(tree.bedId) ?? [];
    members.push(tree);
    beds.set(tree.bedId, members);
  }
  for (const members of beds.values()) {
    for (const [inset, color] of [
      [-6, "#70904584"],
      [0, "#99a356"],
      [4, "#c99667"],
      [9, "#dd9764"],
    ] as const) {
      ctx.beginPath();
      for (const { x, z } of members) {
        for (let j = 0; j < 64; j++) {
          const a = (j * Math.PI) / 32,
            r = bedRadius(x, z, a) - inset;
          const u = x + Math.cos(a) * r,
            v = z + Math.sin(a) * r;
          if (j === 0) ctx.moveTo(u, v);
          else ctx.lineTo(u, v);
        }
        ctx.closePath();
      }
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  ctx.restore();
}

export function weedPatch(level: number, random: () => number) {
  const blades: {
    x: number;
    z: number;
    height: number;
    yaw: number;
    lean: number;
    width: number;
    tint: number;
  }[] = [];
  if (level <= 0) return blades;
  const phase = random() * Math.PI * 2;
  for (let i = 0; i < 140 + level * 80; i++) {
    const tuft = Math.floor(i / 8);
    const a = tuft * 2.39996 + phase;
    const r = 17 + 65 * Math.sqrt((tuft * 0.41421356 + 0.31) % 1);
    const yaw = a + (i % 8) * 0.78 + random() * 0.55;
    const spread = 1 + random() * 5;
    const height =
      10 + level * 6 + random() * (20 + level * 3) * (1 - (r / 95) * 0.6);
    blades.push({
      x: r * Math.cos(a) + spread * Math.sin(yaw),
      z: r * Math.sin(a) + spread * Math.cos(yaw),
      height,
      yaw,
      lean: 0.12 + random() * 0.37,
      width: 1.4 + random() * 1.5,
      tint: random(),
    });
  }
  return blades;
}

export function vinePath(level: number, base: number, angle: number) {
  const points = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const a = angle + t * Math.PI * (1 + level * 0.38);
    const r = base + 1 + 32 * (1 - t) ** 5;
    points.push(
      new THREE.Vector3(
        Math.cos(a) * r,
        1 + t * (9 + level * 8),
        Math.sin(a) * r,
      ),
    );
  }
  return new THREE.CatmullRomCurve3(points);
}

// Two opening leaves share a midrib fold and meet the growing tip at the origin.
export function seedlingLeaves() {
  const uv: number[] = [];
  const positions: number[] = [],
    indices: number[] = [],
    colors: number[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        width = 0.42 * Math.sin(t * Math.PI);
      const base = positions.length / 3;
      for (const j of [-1, 0, 1]) {
        positions.push(
          side * t,
          0.45 * t + 0.23 * Math.sin(t * Math.PI) - 0.17 * Math.abs(j) * width,
          j * width,
        );
        colors.push(0.68 + 0.31 * t, 0.84 + 0.16 * t, 0.56 + 0.19 * t);
        uv.push(0.5 + j * width, t);
      }
      if (i === 0) continue;
      for (const k of [base, base + 1]) {
        if (i > 1) indices.push(k - 3, k - 2, k);
        if (i < 8) indices.push(k, k - 2, k + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function scarRidge() {
  const shape = new THREE.TorusGeometry(1, 0.19, 8, 40);
  const p = shape.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    const a = Math.atan2(y, x);
    const r = 1 + 0.06 * Math.sin(3 * a) + 0.035 * Math.cos(7 * a);
    p.setXYZ(i, x * r, y * r, p.getZ(i) * 0.65 + 0.17 * Math.sin(2 * a));
  }
  shape.rotateX(Math.PI / 2);
  shape.computeVertexNormals();
  return shape;
}

export function lanternPulse(phase: number, offset: number) {
  return 1 + 0.065 * Math.sin(phase * Math.PI) * Math.sin(phase * 26 + offset);
}
