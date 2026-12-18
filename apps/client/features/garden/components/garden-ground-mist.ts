import * as THREE from "three";
import type { Footprint } from "./garden-meadow";

type Site = Pick<Footprint, "x" | "z">;
type Keep = <T extends { dispose: () => void }>(item: T) => T;

// Use the same evaporation clock as the ground. Only moisture left over
// after rainfall contributes extra haze, so steady rain is counted once.
export function atmosphere(
  weather: { cloud: number; rain: number; mist: number },
  wet: number,
  light: number,
  dark: boolean,
  distance: number,
) {
  const { cloud, rain, mist } = weather;
  const residual = Math.max(0, wet - rain);
  const humidity = mist + (1 - mist) * residual * 0.48;
  const retreat = Math.max(0, distance - 1340);
  const sunlight = 1 - 0.8 * cloud - 0.16 * mist;
  const shafts = dark
    ? 0
    : THREE.MathUtils.smoothstep(sunlight, 0.16, 1) * (0.76 + 0.42 * humidity);
  return {
    near:
      retreat + Math.max(80, 1100 + light * 400 - 1020 * humidity - 150 * rain),
    far: retreat + 3150 + light * 850 - 1190 * humidity - 260 * cloud,
    humidity,
    sunlight,
    shafts,
    density: mistDensity(humidity, rain, light, dark),
  };
}

export function mistDensity(
  mist: number,
  rain: number,
  light: number,
  dark: boolean,
) {
  const shade = dark ? 1 : 1 - THREE.MathUtils.clamp(light, 0, 1);
  return Math.min(
    0.62,
    0.48 * mist +
      0.065 * rain +
      0.13 * THREE.MathUtils.smoothstep(shade, 0.2, 1),
  );
}

// Bake moisture into the terrain grid once. Overlapping roots should not
// multiply the opacity in densely planted beds.
export function moisture(
  x: number,
  z: number,
  pond: Footprint | null,
  trees: readonly Site[],
) {
  let wet = 0;
  if (pond) {
    const r = Math.hypot(x - pond.x, (z - pond.z) / 0.69);
    wet =
      1 - THREE.MathUtils.smoothstep(r, pond.radius * 0.65, pond.radius + 170);
  }
  for (const p of trees) {
    const d2 = (x - p.x) ** 2 + (z - p.z) ** 2;
    if (d2 < 180 ** 2)
      wet = Math.max(
        wet,
        0.8 * (1 - THREE.MathUtils.smoothstep(d2, 0, 180 ** 2)),
      );
  }
  const edge = 1 - THREE.MathUtils.smoothstep(Math.hypot(x, z), 830, 1180);
  return edge * (0.36 + 0.64 * wet);
}

export function groundMist(
  scene: THREE.Scene,
  keep: Keep,
  compact: boolean,
  pond: Footprint | null,
  trees: readonly Site[],
  ground: (x: number, z: number) => number,
) {
  const segments = compact ? 40 : 64;
  const grid = keep(new THREE.PlaneGeometry(2400, 2400, segments, segments));
  grid.rotateX(-Math.PI / 2);
  const points = grid.getAttribute("position");
  const weights = new Float32Array(points.count);
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i);
    points.setY(i, ground(x, z));
    weights[i] = moisture(x, z, pond, trees);
  }
  grid.setAttribute("moisture", new THREE.BufferAttribute(weights, 1));

  // One repeatable noise tile shared by broad banks and finer drifting wisps.
  const pixels = new Uint8Array(64 * 64);
  let seed = 317;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const noise = keep(new THREE.DataTexture(pixels, 64, 64, THREE.RedFormat));
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.magFilter = noise.minFilter = THREE.LinearFilter;
  noise.needsUpdate = true;
  const uniforms = {
    field: { value: noise },
    seconds: { value: 0 },
    density: { value: 0 },
    tint: { value: new THREE.Color() },
  };
  const material = keep(
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
      attribute float moisture;
      uniform float seconds;
      varying vec2 groundPoint;
      varying float amount;
      void main(){
        vec3 p=position;
        groundPoint=p.xz;
        p.y+=17.+6.*sin(p.x*.013+p.z*.009-seconds*.21)+4.*cos(p.z*.024+seconds*.14);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        amount=moisture*smoothstep(35.,190.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      uniform sampler2D field;
      uniform float seconds,density;
      uniform vec3 tint;
      varying vec2 groundPoint;
      varying float amount;
      void main(){
        vec2 drift=vec2(12.,3.84)*seconds;
        vec2 p=groundPoint-drift;
        float bank=texture2D(field,p/vec2(12600.,6200.)).r;
        float veil=texture2D(field,(p+.32*drift)/vec2(5300.,2450.)+bank*.012).r;
        float opacity=smoothstep(.23,.82,.66*bank+.34*veil);
        gl_FragColor=vec4(tint,amount*density*opacity);
        #include <colorspace_fragment>
      }`,
    }),
  );
  material.forceSinglePass = true;
  const layer = new THREE.Mesh(grid, material);
  layer.name = "garden-ground-mist";
  layer.layers.set(1);
  layer.visible = false;
  scene.add(layer);
  return (elapsed: number, dark: boolean, density: number) => {
    layer.visible = density > 0.005;
    uniforms.seconds.value = elapsed / 1000;
    uniforms.density.value = density;
    uniforms.tint.value.set(dark ? 0x9ab6ce : 0xe2ece9);
  };
}
