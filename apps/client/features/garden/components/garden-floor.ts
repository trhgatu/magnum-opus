import { paintBeds, type GardenPlot } from "./garden-habit-details";
import * as THREE from "three";
import { sunDirection, terrainPixel, terrainWidth } from "./garden-lighting";
import type { Footprint } from "./garden-meadow";
import { singleLeaf } from "./garden-botany";

// Curl the dry margins without changing the shared canopy or airborne leaves.
export function dryLeaf() {
  const leaf = singleLeaf();
  const p = leaf.getAttribute("position");
  const c = leaf.getAttribute("color");
  let lowest = Infinity;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const curl = x * x * (1.35 + 0.65 * x);
    const y = p.getY(i) + curl;
    lowest = Math.min(lowest, y);
    p.setY(i, y);
    c.setY(i, c.getY(i) * (1 - 0.72 * curl));
  }
  leaf.translate(0, -lowest, 0);
  leaf.computeVertexNormals();
  return leaf;
}

export function fallenDebris(
  tree: Footprint,
  obstacles: Footprint[],
  count: number,
  nearby: Footprint[] = [],
) {
  const result = [];
  const occupied = nearby.slice();
  for (let i = 0; i < count; i++) {
    const twig = i % 10 === 0;
    const radius = twig ? 9 : 7;
    // Preserve the first choice and the compact prefix. Retry locally without
    // consuming the meadow's seeded stream or looping in crowded beds.
    for (let attempt = 0; attempt < 32; attempt++) {
      const a = i * 2.4 + tree.x + 0.35 * Math.sin(i * 4.1) + attempt * 2.4;
      const r = 22 + ((i * 31 + Math.abs(tree.z) + attempt * 17) % 42);
      const drift = 10 * Math.cos(a - 1.2);
      const x = tree.x + Math.sin(a) * (r + drift),
        z = tree.z + Math.cos(a) * (r + drift);
      if (
        occupied.some(
          (o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.radius + radius) ** 2,
        )
      )
        continue;
      if (
        obstacles.some(
          (o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.radius + 9) ** 2,
        )
      )
        continue;
      occupied.push({ x, z, radius });
      result.push({ x, z, a, twig, radius });
      break;
    }
  }
  return result;
}

// Interpolate the same periodic noise at several scales so the tile edges
// match. Keep the random stream independent of the number of visible plants.
function groundTile(random: () => number, relief: boolean) {
  const size = 128;
  const noise = Float32Array.from({ length: size * size }, random);
  const at = (x: number, y: number) => noise[(y & 127) * size + (x & 127)]!;
  const mix = THREE.MathUtils.lerp;
  function sample(x: number, y: number, stride: number) {
    const a = x - (x % stride),
      b = y - (y % stride);
    const u = (x - a) / stride,
      v = (y - b) / stride;
    return mix(
      mix(at(a, b), at(a + stride, b), u),
      mix(at(a, b + stride), at(a + stride, b + stride), u),
      v,
    );
  }
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const fleck = at(x, y);
      const moss = THREE.MathUtils.smoothstep(
        sample(x, y, 16) * 0.38 +
          sample(x, y, 4) * 0.33 +
          sample(x, y, 2) * 0.19 +
          fleck * 0.1,
        0.29,
        0.68,
      );
      const grain = 44 * (fleck - 0.5);
      const index = (y * size + x) * 4;
      if (relief) {
        // R drives bump, G drives roughness. B and A carry moss and grit
        // through the same filtered sample, including distant mip levels.
        const grit = THREE.MathUtils.smoothstep(fleck, 0.78, 0.99);
        pixels[index] = 85 + 64 * moss + grain + 38 * grit;
        pixels[index + 1] = 208 + 41 * moss - 18 * grit;
        pixels[index + 2] = 255 * moss;
        pixels[index + 3] = 255 * grit;
        continue;
      }
      pixels[index] = 224 - 20 * moss + grain;
      pixels[index + 1] = 195 + 38 * moss + grain;
      pixels[index + 2] = 159 + 32 * moss + grain;
      pixels[index + 3] = 255;
    }
  return pixels;
}

export function mossTile(random: () => number) {
  return groundTile(random, false);
}

export function soilGrain(random: () => number) {
  return new Uint8Array(groundTile(random, true).buffer);
}

export function soilSurface(
  ground: THREE.MeshStandardMaterial,
  frost: { value: number },
) {
  const wet = { value: 0 };
  const previous = ground.onBeforeCompile;
  ground.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.soilWet = wet;
    shader.uniforms.soilSnow = frost;
    shader.fragmentShader =
      "uniform float soilWet, soilSnow;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
      #if defined(USE_ROUGHNESSMAP) && defined(USE_MAP)
        float detail=(1.-smoothstep(280.,1150.,length(vViewPosition)))*(1.-soilSnow);
        float earth=smoothstep(.04,.29,sampledDiffuseColor.r-sampledDiffuseColor.g);
        float moss=smoothstep(.31,.77,texelRoughness.b)*(1.-.68*earth);
        float hollow=1.-smoothstep(.32,.66,texelRoughness.r);
        float damp=soilWet*detail*(.45+.55*hollow);
        // Exposed soil picks up less of the meadow's green vertex tint.
        diffuseColor.rgb=mix(diffuseColor.rgb,sampledDiffuseColor.rgb*diffuse,.32*earth*detail);
        vec3 loam=mix(vec3(1.10,.89,.73),vec3(1.38,.93,.68),earth);
        vec3 flecks=mix(loam,vec3(.82,1.18,.83),moss);
        flecks*=.88+.46*texelRoughness.a+.18*texelRoughness.r;
        diffuseColor.rgb*=mix(vec3(1.),flecks,detail)*(1.-.34*damp);
        roughnessFactor=max(.31,roughnessFactor-.18*damp+.07*moss*detail);
      #endif`,
      );
  };
  return wet;
}

// An independent color layer preserves the fine, repeating bump and roughness detail.
export function soilMap(
  steps: Footprint[],
  trees: GardenPlot[],
  compact: boolean,
  random: () => number,
  rocks: Footprint[] = [],
) {
  const size = compact ? 512 : 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fafae7";
  ctx.fillRect(0, 0, size, size);
  function wash(
    x: number,
    z: number,
    r: number,
    color: string,
    aspect = 1,
    angle = 0,
  ) {
    const [u, v] = terrainPixel(x * 2, z * 2, size);
    const radius = (r * size * 2) / terrainWidth;
    if (aspect !== 1) {
      ctx.save();
      ctx.translate(u, v);
      ctx.rotate(angle);
      ctx.scale(1, aspect);
      ctx.translate(-u, -v);
    }
    const gradient = ctx.createRadialGradient(u, v, 0, u, v, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(u - radius, v - radius, radius * 2, radius * 2);
    if (aspect !== 1) ctx.restore();
  }
  for (let i = 0; i < 1200; i++) {
    const x = random() * 2840 - 1420,
      z = random() * 2840 - 1420;
    wash(x, z, 20 + random() * 98, i % 3 ? "#a6ac6e52" : "#efc89073");
  }
  for (const { x, z, radius } of rocks) {
    wash(x + radius * 0.42, z - radius * 0.3, radius * 1.7, "#79b36bdd");
  }
  for (const { x, z } of steps) {
    wash(x + 11, z - 12, 63, "#72a85989");
    wash(x, z, 41 + random() * 13, "#eea769e0");
  }
  paintBeds(ctx, trees);
  for (const { x, z } of trees) {
    // Bake broken fans of exposed earth and moss into the existing map.
    // The shaded side faces away from the sun at negative X and Z.
    wash(x, z, 49, "#c48a5efa");
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + x;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      const reach = 29 + 10 * Math.sin(a * 3.7 + z);
      wash(
        x + dx * reach * 0.78,
        z + dz * reach * 0.78,
        reach,
        "#dfa373ce",
        0.32 + 0.12 * Math.cos(z + i),
        a,
      );
      if (dx * sunDirection.x + dz * sunDirection.z < 0)
        wash(
          x + dx * (reach + 13),
          z + dz * (reach + 13),
          24,
          "#80b351cf",
          0.52,
          a + 1.3,
        );
    }
    wash(x, z, 18, "#583721e8");
  }
  // Break up the broad washes with a small, repeating layer of soil grains.
  const grit = document.createElement("canvas");
  grit.width = grit.height = 128;
  const tile = grit.getContext("2d")!;
  const pixels = tile.createImageData(128, 128);
  pixels.data.set(mossTile(random));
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
