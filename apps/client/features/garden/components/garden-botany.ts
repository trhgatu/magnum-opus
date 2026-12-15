import type { GrownTree } from "@repo/garden-sim";
import * as THREE from "three";

// Dense forks can put hundreds of simulated tips almost at the same point.
// Share a spray within each small cell, keeping its anchor on a real branch.
export function canopyTips(nodes: GrownTree["nodes"]) {
  const cells = new Set<string>();
  return nodes.filter((node) => {
    if (!node.tip) return false;
    const cell = [node.x, node.y, node.z]
      .map((n) => Math.round(n / 10))
      .join(",");
    if (cells.has(cell)) return false;
    cells.add(cell);
    return true;
  });
}

// Folded, lobed leaves. Each spray shares a single geometry across all tips.
export function mapleSpray(compact: boolean) {
  return leafCluster(compact ? 4 : 9);
}

export function singleLeaf() {
  return leafCluster(1).center();
}

function leafCluster(count: number) {
  const vertices: number[] = [],
    indices: number[] = [],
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
    const angle = i * 2.39996;
    const length = 1.05 + 0.31 * Math.sin(i * 4.7 + 0.5);
    const rise = count === 1 ? 0 : 0.91 * Math.cos(i * 1.95) - 0.11;
    const stem = count === 1 ? 0 : 0.24 + 0.18 * Math.sin(i * 2.1);
    const start = vertices.length / 3;
    function vertex(x: number, z: number, vein = false) {
      const radial = z * length + stem;
      const y =
        rise * (z + stem) +
        0.32 * Math.sin(Math.PI * z) -
        0.29 * Math.abs(x) +
        (vein ? 0.06 : 0);
      vertices.push(
        x * Math.cos(angle) + radial * Math.sin(angle),
        y,
        radial * Math.cos(angle) - x * Math.sin(angle),
      );
      const tint = (0.62 + 0.5 * z) * (1 + 0.16 * Math.sin(i * 4.1));
      colors.push(tint, tint * (vein ? 0.82 : 1), tint * 0.84);
    }
    vertex(0, 0.38, true);
    for (let n = 0; n < edge.length - 1; n++) {
      const [x, z] = edge[n]!;
      vertex(x!, z!);
      indices.push(
        start,
        start + 1 + n,
        start + 1 + ((n + 1) % (edge.length - 1)),
      );
    }
    if (stem > 0) {
      // A petiole connects the blade to the simulated tip.
      const base = vertices.length / 3;
      vertices.push(0, 0, 0);
      colors.push(0.36, 0.18, 0.08);
      vertex(-0.036, 0.05);
      vertex(0.036, 0.05);
      indices.push(base, base + 1, base + 2);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

// A ring of tapering ridges that meets the trunk and sinks below the moss.
export function rootFlare() {
  const shape = new THREE.CylinderGeometry(0.83, 1, 2.7, 72, 12, true);
  const pos = shape.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    // Float32 cylinder coordinates can overshoot the top by a few ulps.
    const t = THREE.MathUtils.clamp((1.35 - pos.getY(i)) / 2.7, 0, 1);
    const ridge = Math.pow(
      0.5 +
        0.5 *
          Math.cos(
            6 * a +
              0.65 * t +
              0.95 * Math.sin(3 * a) +
              0.55 * Math.cos(2 * a + t),
          ),
      3,
    );
    const reach = 1.45 + 0.62 * Math.sin(3 * a + 0.7) + 0.42 * Math.cos(5 * a);
    const radius = 0.97 + Math.pow(t, 2.6) * (0.78 + ridge * reach);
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
  // Horizontal grain is periodic so adjacent trunk rings share the same bark.
  const pixels = ctx.createImageData(256, 256);
  const tau = 2 * Math.PI;
  for (let y = 0; y < 256; y++) {
    const v = (y * tau) / 256;
    for (let x = 0; x < 256; x++) {
      const u = (x * tau) / 256;
      const warp =
        u + 0.026 * Math.sin(4 * u + v) + 0.014 * Math.cos(11 * u - 2 * v);
      const crack = Math.pow(
        0.5 + 0.5 * Math.cos(19 * warp + 1.6 * Math.sin(6 * u + v)),
        8,
      );
      const fiber = Math.sin(61 * warp + 3 * Math.sin(9 * u + v));
      const value =
        199 +
        21 * Math.sin(7 * warp) +
        12 * fiber -
        68 * crack +
        31 * (random() - 0.5);
      const offset = (y * 256 + x) * 4;
      pixels.data[offset] = value;
      pixels.data[offset + 1] = value * 0.94;
      pixels.data[offset + 2] = value * 0.87;
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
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
  const sides = 16,
    positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const rings = new Map<
    number,
    { offset: number; axis: THREE.Vector3; v: number }
  >();
  const seams: number[] = [];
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
    seams.push(offset);
    for (let i = 0; i <= sides; i++) {
      const a = (2 * Math.PI * i) / sides;
      const p = axis
        .clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(cross, Math.sin(a))
        .multiplyScalar(
          radius *
            (1 +
              0.056 * Math.sin(5 * a + v) +
              0.035 * Math.sin(3 * a - v * 0.7)),
        );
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
    const continuation = mainChild.get(node.parent) === i;
    const start =
      (continuation ? rings.get(node.parent) : undefined) ??
      ring(node.parent, node.radius * (continuation ? 1.08 : 1.34), tangent);
    // Bisect the incoming and outgoing tangents to round the elbow at a fork.
    const child = nodes[mainChild.get(i) ?? -1];
    if (child) {
      const next = new THREE.Vector3(
        child.x - node.x,
        child.y - node.y,
        child.z - node.z,
      ).normalize();
      if (tangent.dot(next) > -0.9) tangent.add(next).normalize();
    }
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
  // UV wraps duplicate a vertex. Average both sides to hide the lighting seam.
  const normals = geo.getAttribute("normal");
  for (const first of seams) {
    const last = first + sides;
    const n = new THREE.Vector3()
      .fromBufferAttribute(normals, first)
      .add(new THREE.Vector3().fromBufferAttribute(normals, last))
      .normalize();
    normals.setXYZ(first, n.x, n.y, n.z);
    normals.setXYZ(last, n.x, n.y, n.z);
  }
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
