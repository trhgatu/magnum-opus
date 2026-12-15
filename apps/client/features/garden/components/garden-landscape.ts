import {
  clearance,
  understory,
  shrubCrown,
  weatheredRock,
} from "./garden-understory";
import { sampleMeadow, maxTufts, type Footprint } from "./garden-meadow";
import { firTier, curvedBlade, bladeBend } from "./garden-botany";
import { terrainWidth, type groundLighting } from "./garden-lighting";
import * as THREE from "three";

type Keep = <T extends { dispose: () => void }>(item: T) => T;
type Surface = THREE.MeshStandardMaterial;

// The inner clearing stays level so roots, lanterns and picking rings meet the soil.
function elevation(x: number, z: number) {
  const r = Math.hypot(x, z);
  const slope = THREE.MathUtils.smoothstep(r, 800, 1550);
  return (
    slope *
    (105 +
      52 * Math.sin(x / 170) +
      35 * Math.cos(z / 115) +
      18 * Math.sin((z + x) / 64))
  );
}

export function landscape(
  scene: THREE.Scene,
  keep: Keep,
  random: () => number,
  foliageRandom: () => number,
  compact: boolean,
  curve: THREE.CatmullRomCurve3,
  lighting: ReturnType<typeof groundLighting>,
  tones: Record<
    "ground" | "mount" | "mount2" | "grass" | "stone" | "shrub" | "boulder",
    Surface
  >,
  trees: Footprint[],
) {
  const plane = keep(
    new THREE.PlaneGeometry(terrainWidth, terrainWidth, 180, 180),
  );
  plane.rotateX(-Math.PI / 2);
  const positions = plane.getAttribute("position");
  const colors = [];
  const shade = new THREE.Color();
  const meadow = new THREE.Color(0xa9bb64);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i);
    positions.setY(i, elevation(x, z) - 0.5);
    const patch =
      0.38 +
      0.19 * Math.sin(x / 115 + z / 57) +
      0.17 * Math.cos(z / 89 - x / 45) +
      0.15 * random();
    shade.set(0x163731).lerp(meadow, patch);
    shade.multiplyScalar(
      1 - 0.48 * THREE.MathUtils.smoothstep(Math.hypot(x, z), 520, 1080),
    );
    colors.push(shade.r, shade.g, shade.b);
  }
  plane.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  plane.computeVertexNormals();
  tones.ground.vertexColors = true;
  // A small repeating grain breaks up the smooth moss between larger patches.
  const texels = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < texels.length; i += 4) {
    const shade = 148 + Math.floor(random() * 108);
    texels.set([shade, shade, shade, 255], i);
  }
  const grain = keep(new THREE.DataTexture(texels, 128, 128));
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(18, 18);
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipMapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  tones.ground.map = grain;
  tones.ground.bumpMap = grain;
  tones.ground.bumpScale = 0.18;
  const soil = new THREE.Mesh(plane, tones.ground);
  soil.receiveShadow = true;
  scene.add(soil);

  const dummy = new THREE.Object3D();
  function field(
    geometry: THREE.BufferGeometry,
    material: Surface,
    count: number,
    shadow = false,
  ) {
    const mesh = new THREE.InstancedMesh(keep(geometry), material, count);
    mesh.count = 0;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      tilt = 0,
      tint = 1,
      yaw = random() * 6.28,
      lean = 0,
    ) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(lean, yaw, tilt, "YXZ");
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count, dummy.matrix);
      mesh.setColorAt(mesh.count, shade.setScalar(tint));
      mesh.count++;
    };
  }
  // Two overlapping ridgelines surround the clearing at every orbit angle.
  for (const layer of [0, 1]) {
    const peak = field(
      new THREE.DodecahedronGeometry(1, 1),
      layer ? tones.mount : tones.mount2,
      44,
    );
    for (let i = 0; i < 44; i++) {
      const a = (i * 2 * Math.PI) / 44,
        r = 2080 + layer * 800 + random() * 290;
      peak(
        Math.cos(a) * r,
        -150,
        Math.sin(a) * r,
        360 + random() * 310,
        360 + layer * 290 + random() * 380,
        480,
        random() * 0.5,
        0.65 + random() * 0.5,
      );
    }
  }
  // Distant conifers form the horizon, outside the interactive garden.
  tones.mount.flatShading = false;
  tones.mount2.flatShading = false;
  tones.grass.side = THREE.DoubleSide;
  tones.ground.flatShading = false;
  const pine = field(firTier(), tones.mount2, 1440);
  for (let i = 0; i < 480; i++) {
    const a = random() * Math.PI * 2,
      r = 1420 + random() * 600;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const h = 75 + random() * 197,
      shade = 0.25 + random() * 0.45;
    for (let k = 0; k < 3; k++) {
      const w = h * (0.245 - k * 0.025);
      pine(
        x,
        elevation(x, z) + h * (0.15 + k * 0.23),
        z,
        w,
        h * 0.54,
        w,
        0,
        shade + k * 0.16,
      );
    }
  }
  const stone = field(new THREE.DodecahedronGeometry(1, 1), tones.stone, 75);
  const steps = curve.getSpacedPoints(74);
  for (const point of steps) {
    const w = 19 + random() * 6;
    const x = point.x + random() * 6 - 3,
      z = point.z + random() * 6 - 3;
    lighting.occlude(x, z, w * 1.65, 0.88);
    stone(x, 0, z, w, 5, w * 0.87, 0, 0.73 + random() * 0.36);
  }
  const grass = field(curvedBlade(), tones.grass, maxTufts * 8);
  const flower = field(
    new THREE.IcosahedronGeometry(1),
    keep(new THREE.MeshStandardMaterial({ color: 0xffedb1 })),
    maxTufts,
  );
  const obstacles: Footprint[] = steps.map(({ x, z }) => ({
    x,
    z,
    radius: 32,
  }));
  const items = understory(random, obstacles);
  tones.boulder.vertexColors = true;
  tones.boulder.flatShading = false;
  tones.shrub.vertexColors = true;
  tones.shrub.flatShading = false;
  tones.shrub.side = THREE.DoubleSide;
  const rocks = items.filter((o) => o.kind === "rock").length;
  const rock = field(weatheredRock(), tones.boulder, rocks, true);
  const shrub = field(
    shrubCrown(foliageRandom, compact),
    tones.shrub,
    items.length - rocks,
    true,
  );
  for (const item of items) {
    const { x, z, radius, height, tint, yaw, kind } = item;
    // Reserve even hidden footprints to avoid shifting distant grass on tree changes.
    obstacles.push(item);
    if (
      trees.some(
        (t) =>
          (t.x - x) ** 2 + (t.z - z) ** 2 <
          (t.radius + radius + clearance) ** 2,
      )
    )
      continue;
    const stone = kind === "rock";
    lighting.occlude(x, z, radius * 1.45, 0.91);
    const place = stone ? rock : shrub;
    place(
      x,
      elevation(x, z) - height * (stone ? 0.24 : 0.12),
      z,
      radius,
      height,
      radius * (stone ? 0.74 : 0.91),
      0,
      tint,
      yaw,
    );
  }
  const tufts = sampleMeadow(random, obstacles);
  // Mask after sampling so adding a tree cannot rearrange the rest of the meadow.
  for (const { x, z, radius } of tufts) {
    const h = 10 + random() * 16;
    const tint = 0.68 + random() * 0.6;
    const start = random() * Math.PI * 2;
    const bloom = random() < 0.28;
    const hidden = trees.some(
      (tree) =>
        (tree.x - x) ** 2 + (tree.z - z) ** 2 < (tree.radius + radius) ** 2,
    );
    for (let b = 0; b < 8; b++) {
      const yaw = start + ((b + random() * 0.55) * 2 * Math.PI) / 8;
      const spread = 1 + random() * 2;
      const dx = x + Math.sin(yaw) * spread,
        dz = z + Math.cos(yaw) * spread;
      const height = h * (0.62 + random() * 0.38);
      const lean = 0.04 + random() * 0.12;
      if (hidden) continue;
      const y = elevation(dx, dz) - 1;
      grass(
        dx,
        y,
        dz,
        2,
        height,
        2,
        0,
        tint * (0.85 + (0.25 * height) / h),
        yaw,
        lean,
      );
      if (b === 0 && bloom) {
        const tip = new THREE.Vector3(0, 1, bladeBend).applyMatrix4(
          dummy.matrix,
        );
        flower(tip.x, tip.y, tip.z, 3, 2, 3, 0, 1, yaw);
      }
    }
  }
}

export function lanternGlow(keep: Keep) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "#ffea98");
  glow.addColorStop(0.25, "#ffab4277");
  glow.addColorStop(1, "#ff8a2400");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const map = keep(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  return keep(
    new THREE.SpriteMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
}
