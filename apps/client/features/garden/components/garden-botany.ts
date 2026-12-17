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
    uv: number[] = [],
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
    const angle = i * 2.39996 + 0.23 * Math.sin(2.7 * i);
    const warmth = Math.sin(2.17 * i + 0.4);
    const length = 1.05 + 0.31 * Math.sin(i * 4.7 + 0.5);
    const rise = count === 1 ? 0 : 0.91 * Math.cos(i * 1.95) - 0.11;
    const stem = count === 1 ? 0 : 0.24 + 0.18 * Math.sin(i * 2.1);
    const start = vertices.length / 3;
    function vertex(x: number, z: number, vein = false) {
      uv.push(0.5 + x * 0.85, z);
      const radial = z * length + stem;
      const y =
        rise * (z + stem) +
        (0.26 + 0.09 * Math.cos(i)) * Math.sin(Math.PI * z) +
        x * z * 0.32 * Math.sin(3.7 * i) -
        0.29 * Math.abs(x) +
        (vein ? 0.06 : 0);
      vertices.push(
        x * Math.cos(angle) + radial * Math.sin(angle),
        y,
        radial * Math.cos(angle) - x * Math.sin(angle),
      );
      const tint = (0.62 + 0.5 * z) * (1 + 0.16 * Math.sin(i * 4.1));
      colors.push(
        tint * (1 + 0.17 * warmth),
        tint * (vein ? 0.82 : 1) * (1 - 0.045 * warmth),
        tint * (0.84 - 0.12 * warmth),
      );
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
      uv.push(0.5, 0);
      colors.push(0.36, 0.18, 0.08);
      vertex(-0.036, 0.05);
      vertex(0.036, 0.05);
      indices.push(base, base + 1, base + 2);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

// Mipmaps soften the fine veins when the camera pulls away.
export function mapleVeins() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const wash = ctx.createLinearGradient(0, 128, 0, 0);
  wash.addColorStop(0, "#e7d5af");
  wash.addColorStop(1, "#ffffff");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 128, 128);
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (const [x, y] of [
      [52, 10],
      [61, 69],
      [27, 97],
    ] as const) {
      const end = 64 + side * x;
      // Branch from the quadratic midrib. The blue channel also controls
      // transmission, so the vein cores are warmer than the thin blade.
      if (y > 10) {
        for (const fork of [-1, 1]) {
          for (const step of [0.34, 0.51, 0.68, 0.82]) {
            const t = step + fork * 0.028;
            const u = 1 - t;
            const px = 64 + side * x * (1.3 * u * t + t * t);
            const py = 128 - 2 * u * u - y * (1.36 * u * t + t * t);
            const reach = (1 - t) * (18 + side * fork * 2);
            const dx = (side * (x + fork * y) * reach) / 80;
            const dy = ((fork * x - y) * reach) / 80;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo(
              px + dx * 0.6,
              py + dy * 0.4,
              px + dx,
              py + dy,
            );
            ctx.strokeStyle = "#90613255";
            ctx.lineWidth = 1.4 - 0.8 * t;
            ctx.stroke();
          }
        }
      }
      ctx.beginPath();
      ctx.moveTo(64, 126);
      ctx.quadraticCurveTo(64 + side * x * 0.65, 128 - y * 0.68, end, 128 - y);
      ctx.strokeStyle = "#92523566";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "#fff49b";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.moveTo(62, 128);
  ctx.lineTo(64, 2);
  ctx.lineTo(66, 128);
  ctx.fillStyle = "#fff49b";
  ctx.fill();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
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
    // Narrow ridges travel farther than the collar, exposing individual roots.
    const radius =
      0.78 + 0.19 * t + Math.pow(t, 2.6) * (0.54 + ridge * reach * 1.55);
    const bend = a + 0.16 * t * t * Math.sin(3 * a + t);
    pos.setXYZ(
      i,
      Math.cos(bend) * radius,
      pos.getY(i) + 1.08 + ridge * t * (1 - t) - 0.32 * t ** 4 * (1 - ridge),
      Math.sin(bend) * radius,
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
      const plates = Math.sin(5 * warp + 3 * v + 0.7 * fiber);
      // Short fissures split off from the long channels between bark plates.
      const split = Math.pow(
        0.5 +
          0.5 * Math.cos(19 * warp + 1.6 * Math.sin(6 * u + v) + 2.7 * plates),
        12,
      );
      const value =
        199 +
        21 * Math.sin(7 * warp) +
        12 * fiber -
        (72 + 34 * plates) * crack -
        53 * split +
        8 * plates +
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
    {
      offset: number;
      axis: THREE.Vector3;
      along: THREE.Vector3;
      radius: number;
      v: number;
    }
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
    origin: Pick<THREE.Vector3, "x" | "y" | "z">,
    radius: number,
    along: THREE.Vector3,
    previous?: THREE.Vector3,
    v = 0,
  ) {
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
    return { axis, offset, along, radius, v };
  }
  function join(start: number, end: number) {
    for (let k = 0; k < sides; k++) {
      const a = start + k,
        b = end + k;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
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
      ring(parent, node.radius * (continuation ? 1.08 : 1.34), tangent.clone());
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
    // Sample the cubic Hermite midpoint only on bends. Both endpoints stay
    // on the simulation nodes so twigs, scars and leaf anchors still meet.
    let previous = start;
    if (start.along.dot(tangent) < 0.98 && length > 0) {
      const middle = new THREE.Vector3(parent.x, parent.y, parent.z)
        .lerp(new THREE.Vector3(node.x, node.y, node.z), 0.5)
        .addScaledVector(start.along, length / 8)
        .addScaledVector(tangent, -length / 8);
      const direction = new THREE.Vector3(
        node.x - parent.x,
        node.y - parent.y,
        node.z - parent.z,
      )
        .multiplyScalar(1.5 / length)
        .addScaledVector(start.along, -0.25)
        .addScaledVector(tangent, -0.25)
        .normalize();
      previous = ring(
        middle,
        (start.radius + node.radius) / 2,
        direction,
        start.axis,
        start.v + length / 124,
      );
      join(start.offset, previous.offset);
    }
    const end = ring(
      node,
      node.radius,
      tangent,
      previous.axis,
      start.v + length / 62,
    );
    rings.set(i, end);
    join(previous.offset, end.offset);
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
  // Distort periodic strata with the broad noise before adding fine grit.
  // These opaque materials can share the alpha channel as a quartz mask.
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
      if (step === 8) {
        const band =
          (2 * (i % size)) / size +
          (3 * Math.floor(i / size)) / size +
          values[i]! * 0.44;
        const edge = Math.abs(band - Math.round(band));
        pixels[4 * i + 3] = Math.round(
          255 * (1 - THREE.MathUtils.smoothstep(edge, 0.005, 0.052)),
        );
      }
    }
  }
  values.forEach((value, i) => {
    const grey = Math.min(255, Math.round(65 + value * 45));
    pixels[4 * i] = pixels[4 * i + 1] = pixels[4 * i + 2] = grey;
  });
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
