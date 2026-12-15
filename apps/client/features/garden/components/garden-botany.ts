import type { GrownTree } from "@repo/garden-sim";
import * as THREE from "three";

// Folded, lobed leaves. Each spray shares a single geometry across all tips.
export function mapleSpray(compact: boolean) {
  return leafCluster(compact ? 3 : 7);
}

export function singleLeaf() {
  return leafCluster(1).center();
}

function leafCluster(count: number) {
  const vertices: number[] = [],
    colors: number[] = [];
  const edge = [
    [0, 0],
    [-0.48, 0.08],
    [-0.25, 0.24],
    [-0.56, 0.54],
    [-0.18, 0.46],
    [-0.25, 0.76],
    [-0.09, 0.69],
    [0, 1],
    [0.09, 0.69],
    [0.25, 0.76],
    [0.18, 0.46],
    [0.56, 0.54],
    [0.25, 0.24],
    [0.48, 0.08],
    [0, 0],
  ];
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4,
      length = 1.05 + (i % 3) * 0.19;
    function vertex(x: number, z: number, vein = false) {
      const radial = z * length;
      const y =
        z * ((i % 3) - 0.85) * 0.5 +
        0.28 * Math.sin(Math.PI * z) -
        0.16 * Math.abs(x) +
        (vein ? 0.09 : 0);
      vertices.push(
        x * Math.cos(angle) + radial * Math.sin(angle),
        y,
        radial * Math.cos(angle) - x * Math.sin(angle),
      );
      const tint = (0.58 + 0.48 * z) * (i % 2 ? 0.9 : 1.15);
      colors.push(tint, tint * (vein ? 0.68 : 1), tint * 0.84);
    }
    for (let n = 1; n < edge.length; n++) {
      vertex(0, 0.37, true);
      for (const index of [n - 1, n]) {
        const [x, z] = edge[index]!;
        vertex(x!, z!);
      }
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  return shape;
}

// A ring of tapering ridges that meets the trunk and sinks below the moss.
export function rootFlare() {
  const shape = new THREE.CylinderGeometry(0.83, 1, 2.7, 48, 8, true);
  const pos = shape.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const t = (1.35 - pos.getY(i)) / 2.7;
    const ridge = Math.pow(
      0.5 + 0.5 * Math.cos(7 * a + t + Math.sin(3 * a)),
      3,
    );
    const radius = 1 + Math.pow(t, 3) * (1 + ridge * 3.7);
    pos.setXYZ(
      i,
      Math.cos(a) * radius,
      pos.getY(i) + 1.08,
      Math.sin(a) * radius,
    );
  }
  shape.computeVertexNormals();
  return shape;
}

export function barkMap(random: () => number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ead8c3";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 460; i++) {
    const x = random() * 256,
      y = random() * 320 - 64;
    ctx.lineWidth = 1 + random() * 4;
    ctx.strokeStyle = i % 3 ? "#482d2070" : "#fff7c788";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 6, y + 14, x - 5, y + 35, x + 1, y + 72);
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapT = THREE.RepeatWrapping;
  return map;
}

// Layered hanging boughs instead of smooth cone silhouettes.
export function firTier() {
  const shape = new THREE.ConeGeometry(1, 1, 16, 2, true);
  const pos = shape.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const a = ((i % 17) * Math.PI) / 8;
    const t = 0.5 - pos.getY(i);
    const branch = 0.7 + 0.23 * Math.cos(a * 8) + 0.13 * Math.sin(a * 5);
    const radius = t * (0.58 + branch * t * 0.75);
    pos.setXYZ(
      i,
      Math.sin(a) * radius,
      pos.getY(i) - branch * t * t * 0.25,
      Math.cos(a) * radius,
    );
  }
  shape.computeVertexNormals();
  return shape;
}

export const bladeBend = 2.6;
export function curvedBlade() {
  const geometry = new THREE.PlaneGeometry(2, 1, 1, 3);
  const pos = geometry.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;
    pos.setXYZ(i, pos.getX(i) * (1 - t), t, t * t * bladeBend);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// Share rings along the thickest continuation of each limb. Smaller forks start
// their own tube inside the parent, without changing the simulation's nodes.
export const timberRadius = 3;
export function timber(nodes: GrownTree["nodes"]) {
  const sides = 10,
    positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const rings = new Map<
    number,
    { offset: number; axis: THREE.Vector3; v: number }
  >();
  const mainChild = new Map<number, number>();
  nodes.forEach((node, i) => {
    if (!i || node.radius < timberRadius) return;
    const prev = mainChild.get(node.parent);
    if (prev === undefined || node.radius > nodes[prev]!.radius)
      mainChild.set(node.parent, i);
  });
  function ring(
    index: number,
    radius: number,
    along: THREE.Vector3,
    previous?: THREE.Vector3,
    v = 0,
  ) {
    const origin = nodes[index]!;
    const axis = previous?.clone() ?? new THREE.Vector3(1, 0, 0);
    axis.addScaledVector(along, -along.dot(axis));
    if (axis.lengthSq() < 0.001)
      axis.crossVectors(along, new THREE.Vector3(0, 1, 0));
    axis.normalize();
    const cross = new THREE.Vector3().crossVectors(along, axis);
    const offset = positions.length / 3;
    for (let i = 0; i <= sides; i++) {
      const a = (2 * Math.PI * i) / sides;
      const p = axis
        .clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(cross, Math.sin(a))
        .multiplyScalar(radius * (1 + 0.045 * Math.sin(5 * a + v)));
      positions.push(origin.x + p.x, origin.y + p.y, origin.z + p.z);
      uv.push(i / sides, v);
    }
    return { axis, offset, v };
  }
  nodes.forEach((node, i) => {
    if (!i || node.radius < timberRadius) return;
    const parent = nodes[node.parent]!;
    const tangent = new THREE.Vector3(
      node.x - parent.x,
      node.y - parent.y,
      node.z - parent.z,
    );
    const length = tangent.length();
    tangent.normalize();
    const start =
      (mainChild.get(node.parent) === i ? rings.get(node.parent) : undefined) ??
      ring(node.parent, node.radius, tangent);
    const end = ring(
      i,
      node.radius,
      tangent,
      start.axis,
      start.v + length / 62,
    );
    rings.set(i, end);
    for (let k = 0; k < sides; k++) {
      const a = start.offset + k,
        b = end.offset + k;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  });
  if (!indices.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function mineralMap(random: () => number) {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  const values = new Float32Array(size * size);
  for (let step = 32; step >= 1; step /= 2) {
    const n = size / step;
    const grid = Float32Array.from({ length: n * n }, () => random());
    const at = (x: number, y: number) => grid[(y % n) * n + (x % n)]!;
    for (let i = 0; i < values.length; i++) {
      const x = (i % size) / step,
        y = Math.floor(i / size) / step;
      const u = Math.floor(x),
        v = Math.floor(y);
      const row = (j: number) =>
        THREE.MathUtils.lerp(at(u, j), at(u + 1, j), x - u);
      values[i] = values[i]! + THREE.MathUtils.lerp(row(v), row(v + 1), y - v);
    }
  }
  values.forEach((value, i) => {
    const grey = Math.min(255, Math.round(65 + value * 45));
    pixels.set([grey, grey, grey, 255], 4 * i);
  });
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
