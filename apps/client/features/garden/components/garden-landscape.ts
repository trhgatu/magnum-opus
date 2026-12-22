import type { Ecosystem } from "./garden-ecosystem";
import { groundMist } from "./garden-ground-mist";
import { wildlife } from "./garden-wildlife";
import {
  pondSite,
  pondWater,
  bank,
  touchesPond,
  lilyPad,
  lilyPetal,
} from "./garden-pond";
import { bedRadius, type GardenPlot } from "./garden-habit-details";
import {
  fallenDebris,
  dryLeaf,
  soilMap,
  soilGrain,
  pavingStone,
  fern,
  mushroom,
} from "./garden-floor";
import {
  clearance,
  understory,
  shrubCrown,
  weatheredRock,
} from "./garden-understory";
import { sampleMeadow, maxTufts, type Footprint } from "./garden-meadow";
import {
  meadowBlade,
  turfSpray,
  floweringShoot,
  flowerStem,
  species,
} from "./garden-wildflowers";
import { ridge, forestCrown, firTexture } from "./garden-horizon";
import { mothSites, nightMoths } from "./garden-nightlife";
import { terrainWidth, type groundLighting } from "./garden-lighting";
import * as THREE from "three";
import type { Season } from "./garden-season";

type Keep = <T extends { dispose: () => void }>(item: T) => T;
type Surface = THREE.MeshStandardMaterial;

// The inner clearing stays level so roots, lanterns and picking rings meet the soil.
export function elevation(x: number, z: number) {
  const r = Math.hypot(x, z);
  const slope = THREE.MathUtils.smoothstep(r, 800, 1550);
  return (
    THREE.MathUtils.smoothstep(r, 1250, 1900) *
      (38 + 36 * Math.sin((x - z) / 166) + 30 * Math.cos(z / 87)) +
    slope *
      (105 +
        52 * Math.sin(x / 170) +
        35 * Math.cos(z / 115) +
        18 * Math.sin((z + x) / 64) +
        7 * Math.sin(x / 38) * Math.cos(z / 46))
  );
}

export type DetailMesh = {
  mesh: THREE.InstancedMesh;
  near: THREE.BufferGeometry;
  far: THREE.BufferGeometry;
};

// Hysteresis prevents repeated geometry and shadow changes during small zooms.
export function updateDetail(
  { mesh, near, far }: DetailMesh,
  distance: number,
) {
  const geometry = distance < (mesh.geometry === near ? 900 : 800) ? near : far;
  if (mesh.geometry === geometry) return false;
  mesh.geometry = geometry;
  mesh.boundingSphere = null;
  mesh.boundingBox = null;
  return mesh.castShadow;
}

export function landscape(
  scene: THREE.Scene,
  keep: Keep,
  random: () => number,
  foliageRandom: () => number,
  detail: () => number,
  forestRandom: () => number,
  compact: boolean,
  curve: THREE.CatmullRomCurve3,
  lighting: ReturnType<typeof groundLighting>,
  tones: Record<
    | "ground"
    | "mount"
    | "mount2"
    | "grass"
    | "blades"
    | "flowers"
    | "stone"
    | "shrub"
    | "boulder",
    Surface
  >,
  posts: (Footprint & { lit: boolean })[],
  trees: GardenPlot[],
  seasonRef: { readonly current: Season },
  branches: readonly THREE.Vector3[],
  detailMeshes: DetailMesh[],
  camera: THREE.Camera,
  invalidateShadow: () => void,
) {
  const plane = keep(
    new THREE.PlaneGeometry(terrainWidth, terrainWidth, 180, 180),
  );
  plane.rotateX(-Math.PI / 2);
  const positions = plane.getAttribute("position");
  const colors = [];
  const shade = new THREE.Color();
  const meadow = new THREE.Color(0xa9bb64);
  const surfaceOffset = -0.5;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i);
    positions.setY(i, elevation(x, z) + surfaceOffset);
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
  const texels = soilGrain(random);
  const grain = keep(new THREE.DataTexture(texels, 128, 128));
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(30, 30);
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipMapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  tones.ground.roughnessMap = grain;
  tones.ground.bumpMap = grain;
  tones.ground.bumpScale = 0.65;
  const soil = new THREE.Mesh(plane, tones.ground);
  soil.receiveShadow = true;
  scene.add(soil);

  const dummy = new THREE.Object3D();
  function field(
    geometry: THREE.BufferGeometry,
    material: Surface,
    count: number,
    shadow = false,
    closeUp?: () => THREE.BufferGeometry,
  ) {
    const mesh = new THREE.InstancedMesh(keep(geometry), material, count);
    if (closeUp && (!compact || material === tones.boulder))
      detailMeshes.push({ mesh, near: keep(closeUp()), far: geometry });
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
      tint: number | THREE.Color = 1,
      yaw = random() * 6.28,
      lean = 0,
    ) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(lean, yaw, tilt, "YXZ");
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count, dummy.matrix);
      mesh.setColorAt(
        mesh.count,
        typeof tint === "number" ? shade.setScalar(tint) : tint,
      );
      mesh.count++;
    };
  }
  tones.mount.flatShading = false;
  tones.mount.vertexColors = true;
  // Preserve the distant peaks through the clearing fog.
  tones.mount.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <fog_vertex>",
      "#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth = mix(4700., vFogDepth*.74, smoothstep(30.,255.,position.y));\n#endif",
    );
  };
  for (const far of [false, true])
    scene.add(new THREE.Mesh(keep(ridge(far, compact, random)), tones.mount));
  tones.mount2.flatShading = false;
  tones.grass.side = THREE.DoubleSide;
  tones.ground.flatShading = false;
  const canopy = keep(
    new THREE.MeshBasicMaterial({
      map: keep(firTexture(forestRandom)),
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
  );
  canopy.color = tones.mount2.color;
  canopy.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <fog_vertex>",
      "#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth *= .89;\n#endif",
    );
  };
  const forest = new THREE.InstancedMesh(keep(forestCrown()), canopy, 480 * 3);
  forest.count = 0;
  for (let i = 0; i < 480; i++) {
    const a = random() * Math.PI * 2,
      r = 1440 + random() * 620;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const h = (78 + random() * 173) * (0.91 + 0.17 * Math.sin(7 * a));
    const shade = 0.52 + random() * 0.55;
    const width = h * (0.39 + random() * 0.32);
    lighting.occlude(x, z, width * 0.92, 0.86);
    dummy.position.set(x, elevation(x, z) - 12, z);
    dummy.rotation.set(0, random() * Math.PI, (random() - 0.5) * 0.13);
    dummy.scale.set(width, h, width);
    dummy.updateMatrix();
    const tint = new THREE.Color(shade * 0.85, shade, shade * 0.92);
    forest.setMatrixAt(forest.count, dummy.matrix);
    forest.setColorAt(forest.count++, tint);
    // Break the regular spacing with smaller trees around some of the mature pines.
    const count = i % 3;
    for (let j = 0; j < count; j++) {
      const angle = forestRandom() * Math.PI * 2;
      const px = x + width * Math.cos(angle),
        pz = z + width * Math.sin(angle);
      dummy.position.set(px, elevation(px, pz) - 9, pz);
      dummy.rotation.y = angle;
      const scale = 0.45 + 0.38 * forestRandom();
      dummy.scale.set(width * scale, h * scale, width * scale);
      dummy.updateMatrix();
      forest.setMatrixAt(forest.count, dummy.matrix);
      forest.setColorAt(forest.count++, tint.clone().multiplyScalar(0.79));
    }
  }
  scene.add(forest);
  tones.stone.vertexColors = true;
  const stone = field(pavingStone(), tones.stone, 75);
  const pebble = field(
    new THREE.IcosahedronGeometry(1, 0),
    tones.mount2,
    75 * 6 + trees.length * 36,
  );
  const stride = curve.getLength() / 74;
  const steps = curve.getSpacedPoints(74);
  for (const [index, point] of steps.entries()) {
    const tangent = curve.getTangentAt(index / 74);
    const yaw = Math.atan2(tangent.x, tangent.z);
    const w = 19 + random() * 6;
    const offset = (random() - random()) * 4;
    const x = point.x + tangent.z * offset,
      z = point.z - tangent.x * offset;
    lighting.occlude(x, z, w * 1.48, 0.56);
    stone(
      x,
      0,
      z,
      w * 1.16,
      3.6 + detail() * 2,
      stride * 0.51,
      0,
      0.67 + random() * 0.37,
      yaw + (random() - 0.5) * 0.36,
    );
    for (let k = 0; k < 6; k++) {
      const offset = (k % 2 ? 1 : -1) * (w + 4 + detail() * 14);
      const along = (detail() - 0.5) * stride;
      const size = 0.9 + detail() * 2.7;
      pebble(
        x + offset * tangent.z + along * tangent.x,
        0,
        z - offset * tangent.x + along * tangent.z,
        size,
        size * 0.59,
        size * 0.85,
        0,
        0.75 + detail(),
        detail() * 6.28,
      );
    }
  }
  const grass = field(
    meadowBlade(false),
    tones.blades,
    maxTufts * 8,
    false,
    () => meadowBlade(true),
  );
  const plants = keep(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
  );
  const flowers = species.map((kind) =>
    field(floweringShoot(kind, false), tones.flowers, maxTufts, false, () =>
      floweringShoot(kind, true),
    ),
  );
  const obstacles: Footprint[] = steps.map(({ x, z }) => ({
    x,
    z,
    radius: 32,
  }));
  const pond = pondSite([
    ...trees.map((t) => ({ ...t, radius: Math.max(t.radius, 80) })),
    ...posts,
    ...obstacles,
  ]);
  const padSites: Footprint[] = [];
  const wet = (o: Footprint) => pond && touchesPond(pond, o);
  for (const tree of trees) {
    if (!tree.bedId) continue;
    for (let i = 0; i < 36; i++) {
      const a = i * 2.39996 + tree.x;
      const r = bedRadius(tree.x, tree.z, a) - 1;
      const x = tree.x + Math.cos(a) * r,
        z = tree.z + Math.sin(a) * r;
      if (
        trees.some(
          (t) => t !== tree && (t.x - x) ** 2 + (t.z - z) ** 2 < 104 ** 2,
        ) ||
        obstacles.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 36 ** 2)
      )
        continue;
      const w = 2.6 + 1.5 * Math.cos(a * 3);
      pebble(
        x,
        elevation(x, z),
        z,
        w,
        w * 0.72,
        w * 1.4,
        0,
        1.4 + 0.5 * Math.sin(a),
        -a,
      );
    }
  }
  const items = understory(random, obstacles);
  const hiddenItem = (item: Footprint) =>
    wet(item) ||
    trees.some(
      (t) =>
        (t.x - item.x) ** 2 + (t.z - item.z) ** 2 <
        (t.radius + item.radius + clearance) ** 2,
    );
  tones.ground.map = keep(
    soilMap(
      obstacles,
      trees,
      compact,
      detail,
      items.filter((item) => item.kind === "rock" && !hiddenItem(item)),
    ),
  );
  tones.boulder.vertexColors = true;
  tones.boulder.flatShading = false;
  tones.shrub.vertexColors = true;
  tones.shrub.flatShading = false;
  tones.shrub.side = THREE.DoubleSide;
  const rocks = items.filter((o) => o.kind === "rock").length;
  const rock = field(
    weatheredRock(false, true),
    tones.boulder,
    rocks,
    true,
    () => weatheredRock(),
  );
  const shrub = field(
    shrubCrown(foliageRandom, true),
    tones.shrub,
    items.length - rocks,
    true,
    () => shrubCrown(foliageRandom, false),
  );
  const frond = field(fern(), plants, items.length);
  const fungi = field(mushroom(), plants, items.length * 3);
  const perches: THREE.Vector3[] = [],
    blooms: THREE.Vector3[] = [];
  const accents: Footprint[] = [];
  for (const item of items) {
    const { x, z, radius, height, tint, yaw, kind } = item;
    // Reserve even hidden footprints to avoid shifting distant grass on tree changes.
    obstacles.push(item);
    if (hiddenItem(item)) continue;
    const stone = kind === "rock";
    if (stone) {
      perches.push(
        new THREE.Vector3(x, elevation(x, z) + height * 0.61 + 5, z),
      );
      const side = radius + 21;
      const fx = x + Math.cos(yaw) * side,
        fz = z + Math.sin(yaw) * side;
      const conflicts = (o: Footprint) =>
        (o.x - fx) ** 2 + (o.z - fz) ** 2 < (o.radius + 21) ** 2;
      if (
        !wet({ x: fx, z: fz, radius: 21 }) &&
        !items.some((o) => o !== item && conflicts(o)) &&
        !trees.some(conflicts) &&
        !accents.some(conflicts)
      ) {
        accents.push({ x: fx, z: fz, radius: 21 });
        frond(fx, elevation(fx, fz) - 1, fz, 19, 30, 19, 0, 1, yaw);
        const groupSize = Math.floor((yaw * 2) / Math.PI);
        for (let i = 0; i < groupSize; i++) {
          const mx = fx - Math.cos(yaw) * 10 + Math.sin(yaw) * (i - 1) * 7;
          const mz = fz - Math.sin(yaw) * 10 - Math.cos(yaw) * (i - 1) * 7;
          const h = i === 1 ? 10 : 6;
          fungi(
            mx,
            elevation(mx, mz) - 0.5,
            mz,
            h * 0.75,
            h,
            h * 0.75,
            0,
            1,
            yaw,
          );
        }
      }
    }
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
  const exclusions = [...trees, ...accents];
  const litterCount = compact ? 12 : 26;
  const litter: Footprint[] = [];
  const leaf = field(dryLeaf(), plants, trees.length * litterCount);
  const twig = field(
    new THREE.CylinderGeometry(0.4, 1, 1, 5),
    keep(new THREE.MeshStandardMaterial({ color: 0x684228 })),
    trees.length * 3,
  );
  for (const tree of trees) {
    if (!tree.litter) continue;
    for (const piece of fallenDebris(
      tree,
      obstacles,
      litterCount,
      litter.filter(
        (o) => Math.abs(tree.x - o.x) < 92 && Math.abs(tree.z - o.z) < 92,
      ),
    )) {
      const { x, z, a, twig: isTwig } = piece;
      if (wet({ x, z, radius: 9 })) continue;
      litter.push(piece);
      const y = elevation(x, z) + surfaceOffset;
      if (isTwig) twig(x, y + 0.38, z, 0.78, 17, 0.78, Math.PI / 2, 1, a * 2);
      else {
        const size = 6 + 3 * Math.cos(a);
        leaf(
          x,
          y,
          z,
          size,
          1.45 + 0.45 * Math.sin(a),
          size * (1 + 0.18 * Math.cos(2 * a)),
          0,
          new THREE.Color(0x73361d).lerp(
            new THREE.Color(0xe6a851),
            0.5 + 0.5 * Math.sin(3.7 * a),
          ),
          a * 3,
        );
      }
    }
  }
  const blades = compact ? 8 : 18;
  const turf = sampleMeadow(forestRandom, [...obstacles, ...tufts], "turf");
  const carpet = field(
    turfSpray(),
    tones.blades,
    (tufts.length + turf.length) * blades,
  );
  const hue = new THREE.Color();
  const straw = new THREE.Color(1.43, 0.83, 0.44);
  const fresh = new THREE.Color(0.77, 1.12, 0.72);
  const masked = ({ x, z, radius }: Footprint) =>
    wet({ x, z, radius }) ||
    exclusions.some(
      (tree) =>
        (tree.x - x) ** 2 + (tree.z - z) ** 2 < (tree.radius + radius) ** 2,
    );
  function scatter(
    { x, z }: Footprint,
    start: number,
    tint: number,
    hidden: boolean,
    rng: () => number,
  ) {
    for (let k = 0; k < blades; k++) {
      const angle = start + k * 2.4;
      const r = 2 + 9.5 * Math.sqrt((k + 0.5) / blades);
      const px = x + Math.cos(angle) * r,
        pz = z + Math.sin(angle) * r;
      const length = 3.8 + rng() * 5;
      hue
        .copy(fresh)
        .lerp(straw, rng() ** 3)
        .multiplyScalar(tint);
      if (!hidden)
        carpet(
          px,
          elevation(px, pz) - 0.66,
          pz,
          1,
          length,
          0.72,
          0,
          hue,
          angle,
          0.06,
        );
    }
  }
  for (const site of turf) {
    scatter(
      site,
      site.x,
      0.8 + 0.24 * Math.cos(site.z / 70),
      !!masked(site),
      forestRandom,
    );
  }
  // Mask after sampling so adding a tree cannot rearrange the rest of the meadow.
  for (const site of tufts) {
    const { x, z } = site;
    const h = 9 + random() * 17;
    const tint = 0.68 + random() * 0.6;
    const start = random() * Math.PI * 2;
    const drift = Math.sin(x / 66 + z / 95) * Math.cos(z / 54 - x / 103);
    const bloom = random() < 0.32 + 0.28 * drift;
    const hidden = !!masked(site);
    scatter(site, start, tint, hidden, detail);
    for (let b = 0; b < 8; b++) {
      const yaw = start + ((b + random() * 0.55) * 2 * Math.PI) / 8;
      const spread = 1 + random() * 2;
      const dx = x + Math.sin(yaw) * spread,
        dz = z + Math.cos(yaw) * spread;
      const height = h * (0.62 + random() * 0.38);
      const lean = 0.02 + random() * 0.17;
      if (hidden) continue;
      const y = elevation(dx, dz) - 1;
      grass(
        dx,
        y,
        dz,
        1.2 + spread * 0.26,
        height,
        1 + spread * 0.24,
        0,
        tint * (0.85 + (0.25 * height) / h),
        yaw,
        lean,
      );
    }
    if (!hidden && bloom) {
      const kind = Math.floor(
        (0.5 + 0.32 * Math.sin(x / 97 - z / 81) + 0.15 * Math.sin(start)) *
          species.length,
      );
      const size = 12 + h * 0.68 + 2 * Math.cos(start);
      flowers[kind]!(
        x,
        elevation(x, z) - 0.6,
        z,
        size,
        size,
        size,
        0.14 * Math.cos(start * 3),
        0.9 + tint * 0.14,
        start,
      );
      // The field just composed the flower's tilt, yaw and scale on dummy.
      const bloom = flowerStem(1).applyMatrix4(dummy.matrix);
      bloom.y += 2.6;
      blooms.push(bloom);
    }
  }
  if (pond) {
    const stones = field(
      weatheredRock(true, true),
      tones.boulder,
      96,
      true,
      () => weatheredRock(true),
    );
    const reeds = field(meadowBlade(!compact), tones.blades, 360);
    const pads = field(
      lilyPad(),
      keep(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.48,
          side: THREE.DoubleSide,
        }),
      ),
      18,
    );
    const petals = field(
      lilyPetal(),
      keep(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
        }),
      ),
      54,
    );
    for (let i = 0; i < 96; i++) {
      const a = (i * Math.PI) / 48;
      const r = pond.radius * bank(a);
      const x = pond.x + Math.cos(a) * r,
        z = pond.z + Math.sin(a) * r * 0.69;
      const w = 4 + detail() * 9;
      if (detail() < 0.77) {
        stones(
          x,
          -1,
          z,
          w,
          w * (0.36 + detail() * 0.61),
          w * 0.78,
          0,
          0.7 + detail() * 0.6,
          a,
        );
        lighting.occlude(x, z, w * 1.45, 0.86);
      }
      if (i % 16 < 5) {
        for (let j = 0; j < 12; j++) {
          const yaw = detail() * Math.PI * 2;
          reeds(
            x + Math.cos(yaw) * 8,
            -1,
            z + Math.sin(yaw) * 8,
            1.4,
            14 + detail() * 28,
            2,
            0,
            0.68 + detail() * 0.6,
            yaw,
            0.15 + detail() * 0.36,
          );
        }
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = Math.floor(i / 6) * 2.15 + 0.52 + (i % 6) * 0.17;
      const r = pond.radius * (i % 2 ? 0.63 : 0.46);
      const x = pond.x + Math.cos(a) * r,
        z = pond.z + Math.sin(a) * r * 0.69;
      const w = Math.min(
        7 + detail() * 6,
        pond.radius * (i % 2 ? 0.058 : 0.048),
      );
      padSites.push({ x, z, radius: w });
      pads(x, 0.68, z, w, 1, w * 0.89, 0, 0.76 + detail() * 0.44, a + i * 2.4);
      if (i % 6 === 2)
        for (let j = 0; j < 18; j++) {
          const yaw = j * 2.4 + a;
          const inner = j / 17;
          petals(
            x,
            1.15,
            z,
            2.25 - inner * 0.84,
            2.5,
            8.4 - inner * 3.6,
            0,
            new THREE.Color(0xffffff).lerp(
              new THREE.Color(0xffb030),
              inner ** 6,
            ),
            yaw,
            -0.12 - inner * 1.04,
          );
        }
    }
  }
  const water = pond && pondWater(scene, pond, compact, keep, padSites);
  // Keep the single winter bird near the overview camera's target.
  const nearCenter = (a: THREE.Vector3, b: THREE.Vector3) =>
    a.x * a.x + a.z * a.z - (b.x * b.x + b.z * b.z);
  const view = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  const animate = wildlife(
    scene,
    keep,
    blooms,
    [...branches.slice().sort(nearCenter), ...perches.sort(nearCenter)],
    pond,
    compact,
    view,
  );
  const lamps = posts
    .filter((p) => p.lit)
    .map((p) => new THREE.Vector3(p.x, 56, p.z));
  const moths = nightMoths(
    scene,
    keep,
    mothSites(lamps, blooms.slice().sort(nearCenter), compact),
    view,
  );
  const updateMist = groundMist(scene, keep, compact, pond, trees, elevation);
  // Switch only geometry. Instance matrices, colors and the scene stay allocated.
  const update = (
    distance: number,
    elapsed: number,
    dark: boolean,
    activity: Ecosystem,
    density: number,
  ) => {
    const season = seasonRef.current;
    updateMist(elapsed, dark, density);
    // Use the interpolated camera, not the orbit target or pond reflection.
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    animate(elapsed, dark, activity);
    moths?.(elapsed, dark, activity);
    if (water) water(elapsed, dark, season, activity.koi, activity.rain);
    for (const entry of detailMeshes)
      if (updateDetail(entry, distance)) invalidateShadow();
  };
  return { update, pond };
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
