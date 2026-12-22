"use client";

import { grow, type GrownTree } from "@repo/garden-sim";
import type {
  GardenLanternResponse,
  GardenTreeResponse,
} from "@repo/contracts";
import {
  weedPatch,
  vinePath,
  scarRidge,
  seedlingLeaves,
  lanternPulse,
} from "./garden-habit-details";
import { meadowBlade } from "./garden-wildflowers";
import { crosswind, shootWind, windPhase, windShader } from "./garden-wind";
import { fern } from "./garden-floor";
import { ecosystem } from "./garden-ecosystem";
import { atmosphere } from "./garden-ground-mist";
import { soilSurface } from "./garden-floor";
import { rockSurface } from "./garden-rock";
import { gardenAir, gustDuration } from "./garden-air";
import { gardenClock, resolutionScale } from "./garden-motion";
import {
  gardenRain,
  surfaceMoisture,
  windStrength,
  weatherAt,
  weatherLabels,
  type WeatherMode,
} from "./garden-weather";
import { batchTrees } from "./garden-batches";
import { useEffect, useRef, useState } from "react";
import {
  singleLeaf,
  barkMap,
  canopyTips,
  rootFlare,
  mapleSpray,
  mapleVeins,
  timber,
  timberRadius,
  mineralMap,
} from "./garden-botany";
import {
  canopyStrength,
  canopyTransmission,
  shadowRadius,
  groundLighting,
  sunDirection,
  sunHaze,
  shadowRefresh,
  movingShadow,
  skyDome,
  shaftPosition,
  lanternPaper,
} from "./garden-lighting";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { clearForeground, treeObstacles } from "./garden-clearance";

import styles from "./garden-atmosphere.module.css";
import {
  applySeason,
  blossomSpray,
  frostLayer,
  gardenSeason,
  seasonLabels,
  type SeasonChoice,
} from "./garden-season";
import {
  type DetailMesh,
  elevation,
  landscape,
  lanternGlow,
} from "./garden-landscape";
import {
  configureCamera,
  constrainView,
  focusFlight,
  gardenTap,
  homePosition,
  homeTarget,
  scenicOrbit,
  cameraTour,
  scenicViews,
  viewFlight,
  wheelZoom,
} from "./garden-camera";
import { Maximize, Minimize, Orbit, Scan } from "lucide-react";
import { useGardenImmersion } from "./garden-immersion";
import { gardenPath, HIT_RADIUS } from "@/features/garden/lib/garden-layout";
import { lanternDate, lanternLit } from "@/features/garden/lib/garden-story";

/** Cảnh 3D chỉ dựng hình từ trạng thái hiện tại. */

interface GardenSceneProps {
  trees: readonly GardenTreeResponse[];
  /** Mỗi ký ức một đèn bên lối đá (BA §7.5). */
  lanterns: readonly GardenLanternResponse[];
  /** Hôm nay theo múi giờ tài khoản, để biết đèn được thắp bao lâu rồi. */
  today: string;
  /** Sáng tỏ 0..1 (BA §7.4): chỉ đổi sương và nắng, không đổi cây. */
  light: number;
  selection: { id: string } | null;
  onSelect: (id: string | null) => void;
}

const PALETTE = {
  light: {
    ground: "#eeffe6",
    stone: "#dbc39b",
    mount: "#eff8ff",
    mount2: "#45645a",
    bark: "#957962",
    timber: "#946c50",
    ink: "#2a2620",
    ember: "#b5532a",
    grass: "#7d9c45",
    blades: "#91b951",
    flowers: "#fffdf4",
    shrub: "#ffffed",
    sprout: "#ffffed",
    boulder: "#eee8df",
    soil: "#a8977a",
    stake: "#c9a86a",
    fade: "#b8b19f",
    leaf: "#ffb33e",
    leaf2: "#d84b1b",
    paper: "#e6b866",
    paperLit: "#fbe7a6",
    halo: "#e3d9bf",
  },
  dark: {
    ground: "#77989a",
    stone: "#879a9b",
    mount: "#385979",
    mount2: "#213f47",
    bark: "#a88c70",
    timber: "#aa8565",
    ink: "#100e0b",
    ember: "#e07a4a",
    grass: "#417566",
    blades: "#417566",
    flowers: "#96bbd9",
    shrub: "#83a8ac",
    sprout: "#83a8ac",
    boulder: "#7490aa",
    soil: "#4d4436",
    stake: "#a88a52",
    fade: "#5d584d",
    leaf: "#c08a3a",
    leaf2: "#9c4f2b",
    paper: "#d9a24f",
    paperLit: "#ffd987",
    halo: "#574c36",
  },
} as const;

type Tone = keyof (typeof PALETTE)["light"];

const PATH = [
  [-620, 0, 420],
  [-380, 0, 180],
  [-60, 0, 300],
  [220, 0, 80],
  [60, 0, -200],
  [380, 0, -300],
  [640, 0, -120],
] as const;

export default function GardenScene({
  trees,
  lanterns,
  today,
  light,
  selection,
  onSelect,
}: GardenSceneProps) {
  const [paused, setPaused] = useState(false);
  const [orbiting, setOrbiting] = useState(false);
  const [touring, setTouring] = useState(false);
  const toggleTour = useRef(() => {});
  const [viewNames, setViewNames] = useState<string[]>([]);
  const visitView = useRef<(name: string) => void>(() => {});
  const toggleOrbit = useRef(() => {});
  const [weather, setWeather] = useState<WeatherMode>("auto");
  const weatherRef = useRef(weather);
  const pauseRef = useRef(false);
  const syncMotion = useRef(() => {});
  useEffect(() => {
    pauseRef.current = paused;
    weatherRef.current = weather;
    syncMotion.current();
  }, [paused, weather]);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const immersion = useGardenImmersion(stageRef, canvasRef);
  const resetCamera = useRef(() => {});
  const onSelectRef = useRef(onSelect);
  const highlightRef = useRef<(id: string | null) => void>(() => {});
  const [seasonChoice, setSeasonChoice] = useState<SeasonChoice>("calendar");
  const season = gardenSeason(today, seasonChoice);
  const seasonRef = useRef(season);
  const refreshSeason = useRef(() => {});
  useEffect(() => {
    seasonRef.current = season;
    refreshSeason.current();
  }, [season]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    highlightRef.current(selection?.id ?? null);
  }, [selection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const renderer = keep(
      new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }),
    );
    renderer.setPixelRatio(
      Math.min(
        canvas.clientWidth < 640 ? 1.25 : 2,
        window.devicePixelRatio || 1,
      ),
    );
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 5, 9000);
    // Keep moving wildlife out of the pond's cached reflection.
    camera.layers.enable(1);
    const goal = camera.clone();
    const interpolated = camera.clone();
    const controls = keep(new OrbitControls(goal, canvas));
    const zoom = wheelZoom();
    canvas.addEventListener("wheel", zoom.start, { passive: true });
    canvas.addEventListener("pointerdown", zoom.stop);
    configureCamera(controls);
    controls.listenToKeyEvents(canvas);

    const materials = Object.fromEntries(
      (Object.keys(PALETTE.light) as Tone[]).map((tone) => [
        tone,
        keep(new THREE.MeshStandardMaterial({ flatShading: true })),
      ]),
    ) as Record<Tone, THREE.MeshStandardMaterial>;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const updateSky = skyDome(keep, scene);
    const lighting = groundLighting(
      keep,
      materials.ground,
      canvas.clientWidth < 640,
    );
    materials.ground.roughness = 0.96;
    materials.bark.roughness = 0.82;
    materials.stone.roughness = 0.69;
    materials.mount2.roughness = 0.87;
    materials.ink.roughness = 0.5;
    materials.ink.metalness = 0.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const sky = new THREE.HemisphereLight(0xfff7e8, 0x97a9a1, 1.6);
    const sun = new THREE.DirectionalLight(0xffdfb6, 1.8);
    sun.position.copy(sunDirection);
    const compact = canvas.clientWidth < 640;
    const haze = new THREE.Color();
    const overcast = new THREE.Color();
    scene.background = haze;
    const fog = new THREE.Fog(haze);
    scene.fog = fog;
    const hazeStrength = compact ? null : sunHaze(materials.ground, sun);
    const refreshShadow = shadowRefresh(compact);
    sun.castShadow = true;
    const resolution = canvas.clientWidth < 640 ? 1024 : 2048;
    sun.shadow.mapSize.set(resolution, resolution);
    Object.assign(sun.shadow.camera, {
      left: -1150,
      right: 1150,
      top: 1150,
      bottom: -1150,
      near: 20,
      far: 3100,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 1.8;
    sun.shadow.bias = -0.00025;
    scene.add(sun, sky);
    keep(sun.shadow);
    const curve = new THREE.CatmullRomCurve3(
      PATH.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );

    // Cỏ cao quanh cây bị bỏ quên.
    const bladeGeometry = keep(new THREE.ConeGeometry(1, 1, 3));
    bladeGeometry.translate(0, 0.5, 0);
    for (const material of [materials.blades, materials.flowers]) {
      material.vertexColors = true;
      material.flatShading = false;
      material.side = THREE.DoubleSide;
      material.roughness = 0.84;
    }
    const fine = canvas.clientWidth >= 640 && trees.length <= 12;
    const weedGeometry = keep(meadowBlade(fine));
    const broadGeometry = keep(meadowBlade(fine, true));
    const fernGeometry = keep(fern());
    // Ferns share the flower material but have no petal detail.
    fernGeometry.setAttribute(
      "uv",
      new THREE.BufferAttribute(
        new Float32Array(fernGeometry.getAttribute("position").count * 2),
        2,
      ),
    );
    const ivyGeometry = keep(singleLeaf());
    const grassField = (
      group: THREE.Group,
      tree: GardenTreeResponse,
      grown: GrownTree,
    ) => {
      const random = seeded(hashSeed(tree.id));
      const patch = weedPatch(tree.weeds, random);
      const wide = Math.floor(patch.length / 6);
      const blades = new THREE.InstancedMesh(
        weedGeometry,
        materials.blades,
        patch.length - wide,
      );
      const rosettes = new THREE.InstancedMesh(
        broadGeometry,
        materials.blades,
        wide,
      );
      blades.count = rosettes.count = 0;
      const dummy = new THREE.Object3D();
      const shade = new THREE.Color(),
        straw = new THREE.Color(1.45, 0.66, 0.27);
      patch.forEach(({ x, z, height, yaw, lean, width, tint }, i) => {
        dummy.position.set(x, -0.6, z);
        dummy.rotation.set(lean, yaw, 0.13 * (tint - 0.5), "YXZ");
        const broad = i % 6 === 5;
        const mesh = broad ? rosettes : blades;
        dummy.scale.set(
          broad ? width * 1.16 : width * 0.84,
          height * (broad ? 0.52 : 0.92 + 0.22 * tint),
          width * (broad ? 1.5 : 1 + 0.9 * tint),
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(mesh.count, dummy.matrix);
        mesh.setColorAt(
          mesh.count++,
          shade
            .setRGB(0.57, 0.8, 0.65)
            .lerp(straw, tint * tint * 0.8)
            .multiplyScalar(0.65 + height / 85),
        );
      });
      blades.receiveShadow = rosettes.receiveShadow = true;
      group.add(blades, rosettes);
      const fronds = new THREE.InstancedMesh(
        fernGeometry,
        materials.flowers,
        tree.weeds,
      );
      for (let i = 0; i < fronds.count; i++) {
        const anchor = patch[i * 48]!;
        dummy.position.set(anchor.x, 0, anchor.z);
        dummy.rotation.set(0, anchor.yaw, 0);
        const size = 11 + tree.weeds * 1.3;
        dummy.scale.set(size, size * 1.65, size);
        dummy.updateMatrix();
        fronds.setMatrixAt(i, dummy.matrix);
      }
      fronds.receiveShadow = true;
      group.add(fronds);
      if (grown.nodes.length <= 9 || grown.species !== "tree") return;
      const path = vinePath(
        tree.weeds,
        grown.nodes[1]!.radius * grown.scale,
        random() * Math.PI * 2,
      );
      group.add(
        new THREE.Mesh(
          keep(new THREE.TubeGeometry(path, 36, 0.85, 5, false)),
          materials.grass,
        ),
      );
      const ivy = new THREE.InstancedMesh(
        ivyGeometry,
        materials.grass,
        5 + tree.weeds * 3,
      );
      for (let i = 0; i < ivy.count; i++) {
        const t = (i + 0.5) / ivy.count;
        dummy.position.copy(path.getPointAt(t));
        dummy.rotation.set(-0.48, i * 2.4, 0.3, "YXZ");
        dummy.scale.setScalar(6 + random() * 5);
        dummy.updateMatrix();
        ivy.setMatrixAt(i, dummy.matrix);
      }
      group.add(ivy);
    };

    const minerals = keep(mineralMap(seeded(86)));
    materials.stone.map = minerals;
    materials.stone.bumpMap = minerals;
    materials.stone.bumpScale = 0.35;
    materials.stone.roughnessMap = minerals;
    materials.mount2.bumpMap = minerals;
    materials.mount2.bumpScale = 0.42;
    materials.mount2.map = minerals;
    materials.boulder.map = minerals;
    materials.boulder.bumpMap = minerals;
    materials.boulder.bumpScale = 0.58;
    materials.boulder.roughness = 0.8;
    const surfaceRain = { value: 0 };
    rockSurface(materials.stone, surfaceRain);
    rockSurface(materials.boulder, surfaceRain);
    materials.bark.map = keep(barkMap(seeded(71)));
    materials.bark.flatShading = false;
    materials.bark.bumpMap = materials.bark.map;
    materials.bark.bumpScale = 0.23;
    materials.timber.map = materials.timber.bumpMap = materials.bark.map;
    materials.timber.bumpScale = 0.38;
    materials.timber.flatShading = false;
    materials.timber.roughness = 0.94;
    materials.stake.map = materials.bark.map;
    materials.soil.map = minerals;
    materials.soil.flatShading = false;
    materials.soil.bumpMap = minerals;
    materials.soil.bumpScale = 0.48;
    materials.ember.map = materials.bark.map;
    materials.ember.flatShading = false;
    const rootGeometry = keep(rootFlare());
    const veins = keep(mapleVeins());
    materials.sprout.vertexColors = true;
    materials.sprout.side = THREE.DoubleSide;
    materials.sprout.flatShading = false;
    for (const leaf of [materials.leaf, materials.leaf2, materials.fade]) {
      leaf.map = veins;
      leaf.vertexColors = true;
      leaf.flatShading = false;
      leaf.side = THREE.DoubleSide;
    }
    const branchGeometry = keep(
      new THREE.CylinderGeometry(0.94, 1.07, 1.1, 8, 1, true),
    );
    branchGeometry.translate(0, 0.5, 0);
    const sproutGeometry = keep(seedlingLeaves());
    const leafGeometry = keep(
      mapleSpray(canvas.clientWidth < 640 || trees.length > 12),
    );
    const knotGeometry = keep(new THREE.SphereGeometry(1, 16, 10));
    const scarGeometry = keep(scarRidge());
    const moundGeometry = keep(
      new THREE.SphereGeometry(26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    );
    const mound = moundGeometry.getAttribute("position");
    for (let i = 0; i < mound.count; i++) {
      const x = mound.getX(i),
        z = mound.getZ(i);
      mound.setXYZ(
        i,
        x,
        mound.getY(i) * (1 + 0.1 * Math.cos(x * 0.28) * Math.sin(z * 0.51)),
        z * 0.84,
      );
    }
    moundGeometry.computeVertexNormals();
    const stakeGeometry = keep(new THREE.CylinderGeometry(1.65, 2.1, 60, 10));
    const hitMaterial = keep(new THREE.MeshBasicMaterial({ visible: false }));
    const ringMaterial = keep(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    const ringGeometry = keep(new THREE.RingGeometry(68, 71, 96));
    ringGeometry.rotateX(-Math.PI / 2);

    const UP = new THREE.Vector3(0, 1, 0);
    const hits: THREE.Mesh[] = [];
    const bounds = new Map<string, THREE.Box3>();
    const membership = new Map<string, string>();
    let flight: ReturnType<typeof focusFlight> | undefined;
    let orbit: ReturnType<typeof scenicOrbit> | undefined;
    let tour: ReturnType<typeof cameraTour> | undefined;
    const stopTour = () => {
      if (!tour) return;
      tour = undefined;
      setTouring(false);
    };
    const stopOrbit = () => {
      if (!orbit) return;
      orbit = undefined;
      setOrbiting(false);
    };
    let pivotHeight: number | undefined;
    const cancelFlight = () => {
      flight = undefined;
      stopOrbit();
      stopTour();
    };
    const rings = new Map<string, THREE.Mesh>();
    // Chỉ hiện tên cây đang chọn: vườn đông thì nhãn chồng lên nhau; tên mọi
    // cây đã có trong danh sách bên dưới cảnh.
    const tags: {
      id: string;
      element: HTMLElement;
      point: THREE.Vector3;
      /** Tên luống luôn hiện; tên cây chỉ hiện khi được chọn. */
      always?: boolean;
    }[] = [];
    const addTag = (
      id: string,
      text: string,
      point: THREE.Vector3,
      always = false,
    ) => {
      const element = document.createElement(always ? "button" : "span");
      if (element instanceof HTMLButtonElement) {
        element.type = "button";
        element.setAttribute("aria-label", "Xem luống " + text);
        element.title = text;
        element.addEventListener("click", () => {
          canvas.focus({ preventScroll: true });
          onSelectRef.current(id);
        });
      } else {
        element.setAttribute("aria-hidden", "true");
      }
      element.className = always
        ? styles.bedSign!
        : "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded border bg-background px-1.5 text-xs text-foreground";
      element.textContent = text;
      stage.appendChild(element);
      tags.push({ id, element, point, always });
    };

    let selected: string | null = null;

    // Luống (BR-GDN-008): cây cùng Routine đứng chung một cụm trên nền đất
    // riêng; cây chưa vào Routine nào đứng dọc lối đá.
    const placed: { tree: GardenTreeResponse; position: THREE.Vector3 }[] = [];
    const path = gardenPath(trees, lanterns);
    for (const slot of path.slots) {
      const point = curve.getPointAt(slot.t);
      const tangent = curve.getTangentAt(slot.t);
      const extent = Math.max(
        0,
        ...slot.trees.map(({ dx, dz }) => Math.max(Math.abs(dx), Math.abs(dz))),
      );
      const center = point
        .clone()
        .add(
          new THREE.Vector3(-tangent.z, 0, tangent.x).multiplyScalar(
            slot.side * (95 + (slot.bed ? extent + 40 : 0)),
          ),
        );
      if (slot.bed) {
        addTag(
          `bed:${slot.bed.id}`,
          slot.bed.name,
          new THREE.Vector3(
            center.x,
            22,
            center.z + (slot.trees.length === 1 ? 80 : 28),
          ),
          true,
        );
      }
      for (const { tree, dx, dz } of slot.trees) {
        placed.push({
          tree,
          position: center.clone().add(new THREE.Vector3(dx, 0, dz)),
        });
      }
    }

    const posts = path.lanterns.flatMap((spot) => {
      const center = curve.getPointAt(spot.t);
      const tangent = curve.getTangentAt(spot.t);
      center.addScaledVector(
        new THREE.Vector3(-tangent.z, 0, tangent.x),
        spot.side * (spot.lanterns.length > 1 ? 70 : 40),
      );
      return spot.lanterns.map(({ lantern, dx, dz }) => ({
        lantern,
        position: center.clone().add(new THREE.Vector3(dx, 0, dz)),
      }));
    });
    const branches: THREE.Vector3[] = [];
    const origins: THREE.Vector3[] = [];
    const treeGroups: THREE.Group[] = [];
    const obstacles: THREE.Box3[] = [];
    let canopy: THREE.Vector3 | undefined;
    placed.forEach(({ tree, position }) => {
      const group = new THREE.Group();
      treeGroups.push(group);
      group.position.copy(position);
      scene.add(group);

      // shortcut: mọi cây mọc lại trên main thread mỗi lần mở trang; ổn với vài
      // chục cây trong một hai năm. Chuyển sang Web Worker hoặc cache theo
      // (id, số tuần) khi vườn đủ lớn để thấy giật.
      const grown = grow(tree.simVersion, {
        seed: tree.id,
        species: tree.variant === "QUIT" ? "thorn-bush" : "tree",
        weeks: tree.weeks,
      });
      const tips = canopyTips(grown.nodes);
      const height =
        grown.nodes.length > 1
          ? addTree(group, grown, tree, tips, {
              materials,
              keep,
              rootGeometry,
              branchGeometry,
              leafGeometry,
              sproutGeometry,
              knotGeometry,
              scarGeometry,
              bladeGeometry,
              UP,
            })
          : addSeed(group, materials, moundGeometry, stakeGeometry);

      // Sample visible branch tips only. Falling leaves are decorative copies.
      if (grown.species === "tree" && height > 65) {
        if (
          position.length() <= 780 &&
          (!canopy || position.lengthSq() < canopy.lengthSq())
        )
          canopy = position;
        const highTips = tips.filter((n) => n.y * grown.scale > 45);
        const top = highTips.reduce(
          (best, tip) => (!best || tip.y > best.y ? tip : best),
          highTips[0],
        );
        if (top)
          branches.push(
            new THREE.Vector3(top.x, top.y, top.z)
              .multiplyScalar(grown.scale)
              .add(position)
              .add(new THREE.Vector3(0, 8, 0)),
          );
        const random = seeded(hashSeed(tree.id + ":fall"));
        for (let i = 0; i < Math.min(4, highTips.length); i++) {
          const tip =
            highTips[
              Math.floor(
                ((i + random()) * highTips.length) /
                  Math.min(4, highTips.length),
              )
            ]!;
          origins.push(
            new THREE.Vector3(tip.x, tip.y, tip.z)
              .multiplyScalar(grown.scale)
              .add(position),
          );
        }
      }
      lighting.occlude(
        position.x,
        position.z,
        Math.max(40, height * 0.45),
        0.43,
      );
      lighting.occlude(
        position.x,
        position.z,
        Math.max(24, height * 0.17),
        0.87,
      );
      group.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      if (tree.weeds > 0) {
        // Cỏ cao dần theo bậc (BA §7.2); cây không bao giờ nhỏ đi.
        grassField(group, tree, grown);
      }

      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.set(position.x, 1.5, position.z);
      ring.visible = false;
      scene.add(ring);
      rings.set(tree.id, ring);
      const box = new THREE.Box3().expandByPoint(position);
      for (const node of grown.nodes)
        box.expandByPoint(
          new THREE.Vector3(node.x, node.y, node.z)
            .multiplyScalar(grown.scale)
            .add(position),
        );
      box.expandByScalar(20);
      bounds.set(tree.id, box);
      if (grown.nodes.length > 1)
        obstacles.push(
          ...treeObstacles(
            position,
            box,
            Math.max(9, grown.nodes[1]!.radius * grown.scale),
          ),
        );
      if (tree.bed) {
        const key = "bed:" + tree.bed.id;
        membership.set(tree.id, key);
        bounds.set(key, (bounds.get(key) ?? new THREE.Box3()).union(box));
      }

      const hitHeight = Math.max(80, height);
      const hit = new THREE.Mesh(
        keep(
          new THREE.CylinderGeometry(
            grown.nodes.length > 1 ? HIT_RADIUS : 40,
            grown.nodes.length > 1 ? HIT_RADIUS : 40,
            hitHeight,
            8,
          ),
        ),
        hitMaterial,
      );
      hit.position.set(position.x, hitHeight / 2, position.z);
      hit.userData.id = tree.id;
      scene.add(hit);
      hits.push(hit);

      addTag(
        tree.id,
        tree.name,
        new THREE.Vector3(position.x, -14, position.z + 30),
      );
    });
    const detailMeshes: DetailMesh[] = [];
    const { update: updateMeadowDetail, pond } = landscape(
      scene,
      keep,
      seeded(11),
      seeded(47),
      seeded(239),
      seeded(831),
      canvas.clientWidth < 640,
      curve,
      lighting,
      materials,
      posts.map(({ position, lantern }) => ({
        lit: lanternLit(lantern, today) > 0,
        x: position.x,
        z: position.z,
        radius: 52,
      })),
      placed.map(({ tree, position }) => ({
        x: position.x,
        z: position.z,
        bedId: tree.bed?.id ?? null,
        radius: tree.bed ? 100 : tree.weeds > 0 ? 95 : 28,
        litter:
          tree.variant === "BUILD" &&
          tree.weeks.some((week) => week.status === "CARED"),
      })),
      seasonRef,
      branches,
      detailMeshes,
      camera,
      () => {
        renderer.shadowMap.needsUpdate = true;
      },
    );

    // Đèn lồng (BA §7.5): cột gỗ, thân giấy, mái nhỏ, đứng sát lối đá. Ngày
    // ước chừng (tháng, năm) thì có quầng đất nhạt rộng dưới chân, không phát
    // sáng theo độ chính xác ngày.
    batchTrees(scene, treeGroups);
    const paperMap = keep(lanternPaper());
    materials.paper.map = paperMap;
    materials.paper.roughness = 0.94;
    materials.paper.side = THREE.DoubleSide;
    const postGeometry = keep(new THREE.BoxGeometry(4, 62, 4));
    postGeometry.translate(0, 31, 0);
    const paperGeometry = keep(new THREE.BoxGeometry(16, 20, 16));
    const frameGeometry = keep(new THREE.BoxGeometry(1.45, 20, 1.45));
    const capGeometry = keep(new THREE.ConeGeometry(18, 9, 4));
    const haloGeometry = keep(new THREE.CircleGeometry(1, 20));
    haloGeometry.rotateX(-Math.PI / 2);
    const lanternHitGeometry = keep(new THREE.CylinderGeometry(24, 24, 96, 8));
    const lanternRingGeometry = keep(new THREE.RingGeometry(30, 33, 64));
    // Đèn vừa được thắp (BR-GDN-LN-007): giấy sáng màu hơn rồi nhạt dần.
    // Ánh hắt trên đất và giấy dùng cùng độ sáng từ lanternLit.
    const litPapers: {
      material: THREE.MeshStandardMaterial;
      lit: number;
      offset: number;
      aura: THREE.Sprite;
    }[] = [];
    lanternRingGeometry.rotateX(-Math.PI / 2);
    const glow = lanternGlow(keep);
    for (const { lantern, position } of posts) {
      const group = new THREE.Group();
      group.position.copy(position);
      group.add(new THREE.Mesh(postGeometry, materials.bark));
      const lit = lanternLit(lantern, today);
      lighting.occlude(position.x, position.z, 22, 0.76);
      let paperMaterial = materials.paper;
      if (lit > 0) {
        lighting.illuminate(position.x, position.z, lit);
        paperMaterial = keep(
          new THREE.MeshStandardMaterial({ flatShading: true }),
        );
        paperMaterial.side = THREE.DoubleSide;
        paperMaterial.roughness = 0.94;
        paperMaterial.map = paperMap;
        paperMaterial.emissiveMap = paperMap;
        paperMaterial.emissive.set(0xffad40);
        paperMaterial.emissiveIntensity = lit * 1.75;
        const aura = new THREE.Sprite(glow);
        aura.position.y = 56;
        aura.scale.setScalar(48 + lit * 45);
        group.add(aura);
        litPapers.push({
          material: paperMaterial,
          lit,
          offset: hashSeed(lantern.id) % 37,
          aura,
        });
      }
      const paper = new THREE.Mesh(paperGeometry, paperMaterial);
      paper.position.y = 56;
      group.add(paper);
      const frame = new THREE.InstancedMesh(frameGeometry, materials.bark, 4);
      for (let i = 0; i < 4; i++)
        frame.setMatrixAt(
          i,
          new THREE.Matrix4().makeTranslation(
            i % 2 ? 8 : -8,
            56,
            i < 2 ? 8 : -8,
          ),
        );
      group.add(frame);
      const cap = new THREE.Mesh(capGeometry, materials.ink);
      cap.position.y = 69;
      cap.rotation.y = Math.PI / 4;
      group.add(cap);
      cap.castShadow = true;
      const sill = new THREE.Mesh(capGeometry, materials.bark);
      sill.rotation.set(Math.PI, Math.PI / 4, 0);
      sill.scale.set(1, 0.35, 1);
      sill.position.y = 46;
      group.add(sill);
      if (lantern.precision === "MONTH" || lantern.precision === "YEAR") {
        const halo = new THREE.Mesh(haloGeometry, materials.halo);
        const radius = lantern.precision === "YEAR" ? 52 : 34;
        halo.scale.set(radius, 1, radius);
        halo.position.y = 0.8;
        group.add(halo);
      }
      scene.add(group);

      const ring = new THREE.Mesh(lanternRingGeometry, ringMaterial);
      ring.position.set(position.x, 1.5, position.z);
      ring.visible = false;
      scene.add(ring);
      rings.set(lantern.id, ring);
      bounds.set(
        lantern.id,
        new THREE.Box3().setFromCenterAndSize(
          new THREE.Vector3(position.x, 48, position.z),
          new THREE.Vector3(36, 96, 36),
        ),
      );

      const hit = new THREE.Mesh(lanternHitGeometry, hitMaterial);
      hit.position.set(position.x, 48, position.z);
      hit.userData.id = lantern.id;
      scene.add(hit);
      hits.push(hit);

      addTag(
        lantern.id,
        lanternDate(lantern),
        new THREE.Vector3(position.x, -14, position.z + 24),
      );
    }

    const updateRain = gardenRain(
      scene,
      keep,
      compact,
      seeded(914),
      origins,
      elevation,
    );
    const updateAir = gardenAir(
      scene,
      keep,
      origins,
      curve,
      seeded(133),
      canvas.clientWidth < 640,
      elevation,
    );
    const frost = frostLayer(materials.ground);
    const treeBounds = placed.map(({ tree }) => bounds.get(tree.id)!);
    const views = scenicViews(curve, pond, canopy, treeBounds, obstacles);
    setViewNames([...views.keys()]);
    const wetSoil = soilSurface(materials.ground, frost);
    const blossoms = keep(blossomSpray());
    const flowering: THREE.InstancedMesh[] = [];
    // Only thin twigs use this distant mesh. Trunks and close views retain
    // their original profiles, including in shadow and reflection passes.
    const distantBranches = keep(
      new THREE.CylinderGeometry(0.94, 1.07, 1.1, 4, 1, true).translate(
        0,
        0.5,
        0,
      ),
    );
    scene.traverse((mesh) => {
      if (
        mesh instanceof THREE.InstancedMesh &&
        mesh.geometry === branchGeometry
      )
        detailMeshes.push({ mesh, near: branchGeometry, far: distantBranches });
      if (
        mesh instanceof THREE.InstancedMesh &&
        mesh.geometry === leafGeometry &&
        mesh.material === materials.leaf
      )
        flowering.push(mesh);
    });
    let visible = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const breeze = { value: 0 };
    const windUniforms = {
      gardenBreeze: breeze,
      gardenWetness: surfaceRain,
      gardenWindStrength: { value: 1 },
      gardenCrosswind: { value: crosswind(0) },
    };
    let moisture: number | undefined;
    const foliage = [
      materials.leaf,
      materials.leaf2,
      materials.fade,
      materials.sprout,
    ];
    const dryFoliage = foliage.map((leaf) => leaf.roughness);
    const transmission = { value: 0 };
    const depths = new Map<THREE.Material, THREE.MeshDepthMaterial>();
    for (const material of [
      materials.timber,
      materials.ember,
      materials.sprout,
      materials.leaf,
      materials.leaf2,
      materials.fade,
      materials.grass,
      materials.blades,
      materials.flowers,
      materials.shrub,
    ]) {
      const grass = material === materials.blades;
      const botanical = grass || material === materials.flowers;
      const wood =
        material === materials.timber || material === materials.ember;
      const canopy =
        material === materials.sprout ||
        material === materials.leaf ||
        material === materials.leaf2 ||
        material === materials.fade;
      const sway = wood
        ? "0."
        : grass
          ? "position.y*position.y*.83"
          : material === materials.flowers
            ? "max(position.y,0.)*max(position.y,0.)*.046"
            : material === materials.shrub
              ? "position.y*.046"
              : material === materials.grass
                ? "max(position.y,0.)*.48"
                : "length(position)*.105";
      const deform = (source: string) =>
        windShader +
        source.replace(
          "#include <begin_vertex>",
          `
 #include <begin_vertex>
 ${
   wood
     ? ""
     : `
 #ifdef USE_INSTANCING
 ${
   botanical
     ? shootWind(grass, sway)
     : canopy
       ? `
 vec3 anchor=(modelMatrix*instanceMatrix[3]).xyz;
 float phase=gustAt(anchor.xz,.18);
 float wave=sin(phase*3.+anchor.y*.026)+.33*sin(phase*5.);
 transformed.x+=wave*${sway}*windForce(phase);
 `
       : `
 mat4 bushFrame=modelMatrix*instanceMatrix;
 float phase=gustAt(bushFrame[3].xz,.18);
 float bend=windForce(phase)*(.86+.24*sin(3.*phase))*${sway};
 transformed+=localPush(mat3(bushFrame),windPush(length(bushFrame[0].xyz)*bend));
 `
 }
 #endif
 `
 }
 ${
   wood || canopy
     ? `
 // Evaluate in world space so adjacent branches and batched leaf bases
 // agree at their joint even when the instance scales differ.
 mat4 treeFrame=modelMatrix;
 #ifdef USE_INSTANCING
 treeFrame=modelMatrix*instanceMatrix;
 #endif
 vec3 treePoint=(treeFrame*vec4(position,1.)).xyz;
 float flex=smoothstep(8.,215.,treePoint.y);
 float treePhase=gustAt(treePoint.xz,.42+treePoint.y*.0018);
 float drift=windForce(treePhase)*(2.6+.48*sin(2.*treePhase));
 vec3 delta=windPush(flex*drift);
 ${canopy ? "delta.y-=gardenWetness*length(position)*.85;" : ""}
 float bow=smoothstep(9.,50.,treePoint.y)*(1.-smoothstep(50.,106.,treePoint.y));
 float bearing=dot(treePoint.xz,vec2(.009,-.007));
 delta.xz+=4.5*bow*vec2(cos(bearing),sin(bearing));
 transformed+=localPush(mat3(treeFrame),delta);
 `
     : ""
 }
 `,
        );
      material.customProgramCacheKey = () =>
        material === materials.timber ? "timber" : sway;
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, windUniforms);
        if (material === materials.timber) {
          shader.uniforms.barkRain = surfaceRain;
          // Use the resting position so grain and moss stay anchored during sway.
          shader.vertexShader =
            "varying vec3 barkPoint;\n" +
            shader.vertexShader.replace(
              "#include <project_vertex>",
              "barkPoint=treePoint;\n#include <project_vertex>",
            );
          shader.fragmentShader =
            "uniform float barkRain; varying vec3 barkPoint;\n" +
            shader.fragmentShader.replace(
              "#include <roughnessmap_fragment>",
              `#include <roughnessmap_fragment>
             float grain=smoothstep(.12,.78,sampledDiffuseColor.g);
             float tone=sin(dot(barkPoint.xz,vec2(.021,.033)));
             diffuseColor.rgb*=vec3(1.+.19*tone,1.+.08*tone,1.-.07*tone);
             float patchiness=sin(barkPoint.x*.68+barkPoint.z*.37)
               +.55*sin(dot(barkPoint,vec3(-1.3,.81,1.7)));
             float moss=1.-smoothstep(1.,8.,barkPoint.y-2.*patchiness+3.*grain);
             float contact=1.-smoothstep(0.,2.2,barkPoint.y);
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.108,.028)*(.55+grain),.83*moss);
             diffuseColor.rgb*=1.-.38*contact-.25*barkRain;
             roughnessFactor *= 1.-(.3*grain+.32*barkRain)*(1.-.76*moss);`,
            );
        }
        if (botanical) {
          shader.vertexShader =
            "varying vec2 bladeUv;\n" +
            shader.vertexShader.replace(
              "#include <uv_vertex>",
              "#include <uv_vertex>\nbladeUv=uv;",
            );
          shader.fragmentShader =
            "varying vec2 bladeUv;\n" +
            shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
             float across=bladeUv.x*2.-1.;
             float along=bladeUv.y;
             float detail=(1.-smoothstep(.07,.42,fwidth(across)))*smoothstep(0.,.14,along);
             float ridge=1.-smoothstep(.02,.18,abs(across));
             float margin=smoothstep(.72,1.,abs(across));
             ${
               grass
                 ? `
             float fold=smoothstep(-.16,.16,across)-.5;
             float fiber=cos(21.*across+along*2.);
             diffuseColor.rgb*=1.+detail*(.29*fold+.22*ridge+.12*margin+.045*fiber);
             `
                 : `
             float streak=cos(14.*across+.6*along);
             float throat=1.-smoothstep(.18,.85,along);
             diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.72,.44),detail*throat);
             diffuseColor.rgb*=1.+detail*(.14*margin-.13*ridge+.06*streak-.09);
             `
             }`,
            );
        }
        if (canopy) {
          shader.vertexShader =
            "varying float beadSeed;\n" +
            shader.vertexShader.replace(
              "#include <uv_vertex>",
              `#include <uv_vertex>
             beadSeed=.5;
             #ifdef USE_INSTANCING
               beadSeed=fract(dot(instanceMatrix[3].xyz,vec3(.137,.231,.079)));
             #endif`,
            );
          shader.uniforms.gardenTransmission = transmission;
          shader.fragmentShader = canopyTransmission(shader.fragmentShader);
        } else if (botanical || material === materials.shrub)
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
 #if NUM_DIR_LIGHTS > 0
 float back=max(0.,-dot(normal,directionalLights[0].direction));
 float rim=pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.);
 outgoingLight+=diffuseColor.rgb*directionalLights[0].color*back*(.05+.13*rim);
 #endif
 #include <opaque_fragment>
 `,
          );

        shader.vertexShader = deform(shader.vertexShader);
      };
      if (wood || canopy || material === materials.shrub) {
        depths.set(material, movingShadow(keep, windUniforms, deform, sway));
      }
    }
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh && object.castShadow) {
        const depth = depths.get(object.material);
        if (depth) object.customDepthMaterial = depth;
      }
    });
    lighting.bindReceiver(materials.stone);
    lighting.bindReceiver(materials.grass);
    lighting.bindReceiver(materials.blades);
    lighting.bindReceiver(materials.flowers);
    const nearby = [
      materials.timber,
      materials.bark,
      materials.boulder,
      materials.shrub,
      materials.soil,
      materials.stake,
    ];
    for (const material of nearby) lighting.bindReceiver(material);
    const canMove = () =>
      visible && !document.hidden && !motion.matches && !pauseRef.current;
    const clock = gardenClock(compact);
    const resolutionFor = resolutionScale(compact, renderer.getPixelRatio());
    let previousTime = 0;
    let windTime = 0;
    let lastShafts = -1;
    let frame = 0;
    let dirty = true;
    const requestRender = () => {
      dirty = true;
      schedule();
    };
    const schedule = () => {
      if (frame || !visible || document.hidden) return;
      frame = requestAnimationFrame((now) => {
        frame = 0;
        if (!visible || document.hidden) return;
        const moving = canMove();
        const elapsed = clock.tick(now, dirty);
        if (moving) schedule();
        if (elapsed === undefined) return;
        if (!moving) clock.suspend();
        const updateOverlay = dirty || !!orbit || !!tour;
        dirty = false;
        const delta = elapsed - previousTime;
        const ratio = resolutionFor(moving ? delta : 0);
        previousTime = elapsed;
        if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
        if (tour && moving) {
          const done = tour(delta);
          pivotHeight = controls.target.y;
          if (done) stopTour();
        } else if (flight) {
          const done = flight(now, motion.matches);
          pivotHeight = controls.target.y;
          if (done) flight = undefined;
          else requestRender();
        } else if (moving) orbit?.(goal.position, controls.target, delta);
        controls.update();
        constrainView(goal, controls.target, elevation, pivotHeight);
        goal.updateMatrixWorld();
        if (zoom.step(interpolated, goal, now, motion.matches)) requestRender();
        camera.position.copy(interpolated.position);
        camera.quaternion.copy(interpolated.quaternion);
        camera.position.y = Math.max(
          camera.position.y,
          elevation(camera.position.x, camera.position.z) + 16,
        );
        clearForeground(camera, controls.target, obstacles);
        const time = motion.matches ? 0 : elapsed;
        const dark = isDark();
        const weather = weatherAt(weatherRef.current, time);
        const { cloud, rain, mist, wind: speed } = weather;
        const wet = surfaceMoisture(moisture, rain, delta, motion.matches);
        const air = atmosphere(
          weather,
          wet,
          light,
          dark,
          controls.getDistance(),
        );
        fog.near = air.near;
        fog.far = air.far;
        overcast.set(dark ? 0x354b66 : 0xc1d2da);
        haze
          .set(dark ? 0x203448 : 0xffedd0)
          .lerp(overcast, Math.min(1, cloud + air.humidity * 0.7));
        fog.color.copy(haze);
        updateSky(dark, haze, cloud, time);
        const sunlight = air.sunlight;
        transmission.value = canopyStrength(dark, sunlight);
        sun.intensity = ((dark ? 1.04 : 2.38) + light * 1.05) * sunlight;
        sun.shadow.intensity = (dark ? 0.68 : 0.88) * sunlight;
        sun.shadow.radius = shadowRadius(compact, dark, sunlight);
        sky.intensity = (dark ? 1.88 : 1.72) * (1 - 0.14 * rain);
        if (hazeStrength)
          hazeStrength.value = (0.09 + 0.085 * light) * air.shafts;
        updateRain(time, rain, dark, wet, motion.matches);
        const strength = windStrength(speed);
        if (
          !moving &&
          (wet !== moisture ||
            strength !== windUniforms.gardenWindStrength.value)
        )
          renderer.shadowMap.needsUpdate = true;
        moisture = wet;
        windUniforms.gardenWindStrength.value = strength;
        materials.ground.roughness = 0.96 - 0.39 * wet;
        materials.blades.roughness = materials.flowers.roughness =
          0.84 - 0.34 * wet;
        foliage.forEach((leaf, i) => {
          leaf.roughness = dryFoliage[i]! * (1 - 0.42 * wet);
        });
        wetSoil.value = wet;
        surfaceRain.value = wet;
        windTime += delta * speed;
        const wind = motion.matches ? 0 : windTime / gustDuration;
        const cycle = Math.floor(wind);
        const phase = wind - cycle;
        breeze.value = windPhase(phase, motion.matches);
        windUniforms.gardenCrosswind.value = crosswind(wind);

        for (const { material, lit, offset, aura } of litPapers) {
          const pulse = lanternPulse(phase, offset);
          material.emissiveIntensity = lit * 1.75 * pulse;
          aura.scale.setScalar((48 + lit * 45) * pulse);
        }
        const activity = ecosystem(
          seasonRef.current,
          { cloud, rain, mist },
          dark,
        );
        updateMeadowDetail(
          controls.getDistance(),
          time,
          dark,
          activity,
          air.density,
        );
        updateAir(
          phase,
          dark,
          canvas.height,
          cycle,
          seasonRef.current,
          time,
          activity.glow,
          activity.firefly,
        );
        renderer.shadowMap.needsUpdate = refreshShadow(
          breeze.value,
          now,
          moving,
          controls.getDistance(),
          sun.shadow.intensity,
          delta,
          renderer.shadowMap.needsUpdate,
          windUniforms.gardenCrosswind.value,
        );
        renderer.render(scene, camera);
        const shaftLevel = Math.round(air.shafts * 100);
        if (updateOverlay || dirty || shaftLevel !== lastShafts) {
          const shafts = shaftPosition(controls.getAzimuthalAngle());
          stage.style.setProperty("--sun-left", shafts.left.toFixed(1) + "%");
          stage.style.setProperty(
            "--sun-strength",
            (shafts.opacity * air.shafts).toFixed(2),
          );
          lastShafts = shaftLevel;
          if (updateOverlay || dirty) placeTags();
        }
      });
    };
    const isDark = () => document.documentElement.classList.contains("dark");
    const applyTheme = () => {
      const dark = isDark();
      const palette = dark ? PALETTE.dark : PALETTE.light;
      for (const tone of Object.keys(palette) as Tone[]) {
        materials[tone].color.set(palette[tone]);
      }
      applySeason(materials, seasonRef.current, dark);
      for (const mesh of flowering) {
        const shape = seasonRef.current === "spring" ? blossoms : leafGeometry;
        if (mesh.geometry === shape) continue;
        mesh.geometry = shape;
        mesh.boundingSphere = null;
        renderer.shadowMap.needsUpdate = true;
      }
      frost.value = seasonRef.current === "winter" ? (dark ? 0.55 : 0.92) : 0;
      ringMaterial.color.set(dark ? 0xffe6a3 : 0xffc75e);
      for (const { material, lit } of litPapers) {
        material.color
          .set(palette.paper)
          .lerp(new THREE.Color(palette.paperLit), lit);
      }
      renderer.toneMappingExposure = dark ? 1.09 : 1.03;
      sky.groundColor.set(dark ? 0x364454 : 0xa89767);
      for (const material of nearby)
        material.emissiveIntensity = dark ? 0.74 : 0.09;
      materials.ground.emissiveIntensity = dark ? 0.78 : 0.12;
      materials.stone.emissiveIntensity = dark ? 1.04 : 0.16;
      materials.grass.emissiveIntensity = dark ? 0.75 : 0.12;
      materials.blades.emissiveIntensity = materials.flowers.emissiveIntensity =
        materials.grass.emissiveIntensity;
      sky.color.set(dark ? 0x97c2ff : 0xfff8ef);
      sun.color.set(dark ? 0xabcfff : 0xffdc9d);
      requestRender();
    };
    highlightRef.current = (id) => {
      selected = id;
      for (const tag of tags)
        if (tag.always)
          tag.element.setAttribute("aria-pressed", String(tag.id === id));
      for (const [ringId, ring] of rings)
        ring.visible = ringId === id || membership.get(ringId) === id;
      const box = id && bounds.get(id);
      if (box) {
        stopTour();
        stopOrbit();
        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = !motion.matches;
        zoom.stop();
        flight = focusFlight(
          goal,
          controls.target,
          box,
          id.startsWith("bed:"),
          performance.now(),
          Array.from(bounds)
            .filter(
              ([key]) =>
                !key.startsWith("bed:") &&
                key !== id &&
                membership.get(key) !== id,
            )
            .map(([, obstacle]) => obstacle),
        );
      }
      requestRender();
    };
    const home = () => {
      cancelFlight();
      pivotHeight = undefined;
      // Flush any pending orbit/pan inertia before restoring the overview.
      controls.enableDamping = false;
      controls.update();
      zoom.stop();
      goal.position.copy(homePosition);
      controls.target.copy(homeTarget);
      controls.update();
      controls.enableDamping = !motion.matches;
      requestRender();
    };
    const reset = () => {
      home();
      onSelectRef.current(null);
    };
    resetCamera.current = reset;
    const prepareCamera = () => {
      zoom.stop();
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = !motion.matches;
    };
    toggleTour.current = () => {
      if (tour) return stopTour();
      if (motion.matches || pauseRef.current) return;
      cancelFlight();
      onSelectRef.current(null);
      prepareCamera();
      tour = cameraTour(goal, controls.target, views);
      setTouring(true);
      requestRender();
    };
    visitView.current = (name) => {
      const view = views.get(name);
      if (!view) return;
      stopTour();
      onSelectRef.current(null);
      prepareCamera();
      flight = viewFlight(goal, controls.target, view, performance.now());
      requestRender();
    };
    toggleOrbit.current = () => {
      if (orbit) return stopOrbit();
      if (motion.matches || pauseRef.current) return;
      cancelFlight();
      prepareCamera();
      orbit = scenicOrbit();
      setOrbiting(true);
      requestRender();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (
        event.key.startsWith("Arrow") ||
        ["+", "=", "-", "_"].includes(event.key)
      )
        cancelFlight();
      if (event.key === "Home" || event.key === "Escape") reset();
      else if (event.key === "+" || event.key === "=") {
        zoom.start();
        controls.dollyIn(0.8);
      } else if (event.key === "-") {
        zoom.start();
        controls.dollyOut(0.8);
      } else return;
      event.preventDefault();
    };
    canvas.addEventListener("keydown", onKeyDown);
    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = THREE.MathUtils.clamp(69 / camera.aspect, 38, 80);
      camera.updateProjectionMatrix();
      goal.aspect = camera.aspect;
      goal.fov = camera.fov;
      goal.updateProjectionMatrix();
      requestRender();
    };
    const projected = new THREE.Vector3();
    const placeTags = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      for (const tag of tags) {
        projected.copy(tag.point).project(camera);
        tag.element.hidden =
          Math.abs(projected.z) > 1 ||
          // Ngoài khung hình thì ẩn, để nhãn không tràn ra khỏi cảnh.
          Math.abs(projected.x) > 1 ||
          Math.abs(projected.y) > 1 ||
          (!tag.always && tag.id !== selected);
        if (tag.always) {
          projected.x = THREE.MathUtils.clamp(projected.x, -0.76, 0.76);
          projected.y = Math.max(projected.y, -1 + 64 / height);
        }
        tag.element.style.transform = `translate(${(projected.x * 0.5 + 0.5) * width}px,${(-projected.y * 0.5 + 0.5) * height}px) translate(-50%,0)`;
      }
    };

    const sync = () => {
      if (motion.matches) {
        stopOrbit();
        stopTour();
      }
      controls.enableDamping = !motion.matches;
      cancelAnimationFrame(frame);
      frame = 0;
      clock.suspend();
      requestRender();
    };
    syncMotion.current = sync;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    // The scene clock already schedules the orbit. Marking each step dirty
    // would bypass the compact frame limit.
    const controlChange = () => {
      if (!orbit && !tour) requestRender();
    };
    controls.addEventListener("change", controlChange);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tap = gardenTap();
    const onPointerUp = (event: PointerEvent) => {
      if (!tap.up(event)) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(hits)[0];
      if (hit) onSelectRef.current(hit.object.userData.id as string);
    };
    canvas.addEventListener("pointerdown", tap.down);
    canvas.addEventListener("pointermove", tap.move);
    canvas.addEventListener("pointercancel", tap.cancel);
    canvas.addEventListener("pointerup", onPointerUp);

    const themeObserver = new MutationObserver(applyTheme);
    refreshSeason.current = applyTheme;
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    applyTheme();
    resize();
    home();
    highlightRef.current(selection?.id ?? null);
    controls.addEventListener("start", cancelFlight);

    return () => {
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      syncMotion.current = () => {};
      cancelAnimationFrame(frame);
      resetCamera.current = () => {};
      visitView.current = () => {};
      toggleOrbit.current = () => {};
      toggleTour.current = () => {};
      stopTour();
      stopOrbit();
      controls.removeEventListener("start", cancelFlight);
      controls.removeEventListener("change", controlChange);
      canvas.removeEventListener("wheel", zoom.start);
      canvas.removeEventListener("pointerdown", zoom.stop);
      canvas.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("pointerdown", tap.down);
      canvas.removeEventListener("pointermove", tap.move);
      canvas.removeEventListener("pointercancel", tap.cancel);
      canvas.removeEventListener("pointerup", onPointerUp);
      themeObserver.disconnect();
      refreshSeason.current = () => {};
      resizeObserver.disconnect();
      for (const tag of tags) tag.element.remove();
      scene.traverse((object) => {
        if (object instanceof THREE.InstancedMesh) object.dispose();
      });
      for (const item of disposables) item.dispose();
      highlightRef.current = () => {};
    };
    // Dựng lại cảnh khi dữ liệu vườn đổi; chọn cây chỉ đổi vòng sáng.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trees, lanterns, today, light]);

  return (
    <div
      ref={stageRef}
      className={`${styles.stage} relative overflow-hidden`}
      data-immersive={immersion.active || undefined}
      onKeyDownCapture={immersion.keyDown}
    >
      <select
        aria-label="Mùa trong vườn"
        className="absolute left-3 top-3 z-10 min-h-10 rounded-full bg-black/55 px-3 text-xs font-medium text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        value={seasonChoice}
        onChange={(event) =>
          setSeasonChoice(event.target.value as SeasonChoice)
        }
      >
        <option className="bg-slate-900 text-white" value="calendar">
          Theo ngày · {seasonLabels[gardenSeason(today, "calendar")]}
        </option>
        {Object.entries(seasonLabels).map(([mode, label]) => (
          <option className="bg-slate-900 text-white" key={mode} value={mode}>
            Mùa {label}
          </option>
        ))}
      </select>
      <select
        aria-label="Góc ngắm cảnh"
        className="absolute left-3 top-16 z-10 min-h-10 rounded-full bg-black/55 px-3 text-xs font-medium text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        value=""
        onChange={(event) => visitView.current(event.target.value)}
      >
        <option disabled value="">
          Góc ngắm cảnh
        </option>
        {viewNames.map((name) => (
          <option className="bg-slate-900 text-white" key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Khu vườn 3D. Dùng phím mũi tên để di chuyển, cộng và trừ để thu phóng, Home hoặc Escape để về toàn cảnh."
        className="block h-[clamp(360px,62vw,620px)] w-full cursor-grab touch-none active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      />
      <div aria-hidden="true" className={styles.air} />
      <button
        type="button"
        data-immersive-toggle=""
        aria-label={immersion.active ? "Thoát toàn màn hình" : "Toàn màn hình"}
        title={
          immersion.active ? "Thoát toàn màn hình (Esc)" : "Toàn màn hình (F)"
        }
        aria-keyshortcuts={immersion.active ? "Escape F" : "F"}
        className="absolute right-3 top-28 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        onClick={immersion.toggle}
      >
        {immersion.active ? (
          <Minimize aria-hidden="true" className="size-5" />
        ) : (
          <Maximize aria-hidden="true" className="size-5" />
        )}
      </button>
      <button
        type="button"
        className="absolute left-3 top-28 z-10 min-h-10 rounded-full bg-black/55 px-3 text-xs font-medium text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40 motion-reduce:hidden"
        disabled={paused && !touring}
        onClick={() => toggleTour.current()}
      >
        {touring ? "Dừng tham quan" : "Tham quan vườn"}
      </button>
      <button
        type="button"
        aria-label="Về toàn cảnh"
        title="Về toàn cảnh (Home)"
        className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        onClick={() => resetCamera.current()}
      >
        <Scan aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Tự xoay góc nhìn"
        aria-pressed={orbiting}
        title={orbiting ? "Dừng tự xoay" : "Tự xoay góc nhìn"}
        disabled={paused && !orbiting}
        className="absolute right-3 top-16 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40 aria-pressed:bg-emerald-800 motion-reduce:hidden"
        onClick={() => toggleOrbit.current()}
      >
        <Orbit aria-hidden="true" className="size-5" />
      </button>
      <select
        aria-label="Thời tiết trong vườn"
        className="absolute left-3 bottom-3 z-10 min-h-10 max-w-[42%] rounded-full bg-black/55 px-3 text-xs font-medium text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        value={weather}
        onChange={(event) => setWeather(event.target.value as WeatherMode)}
      >
        {Object.entries(weatherLabels).map(([mode, label]) => (
          <option className="bg-slate-900 text-white" key={mode} value={mode}>
            {label}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="absolute right-3 bottom-3 z-10 min-h-10 rounded-full bg-black/55 px-4 text-xs font-medium text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white motion-reduce:hidden"
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? "Bật chuyển động" : "Dừng chuyển động"}
      </button>
    </div>
  );
}

interface TreeKit {
  materials: Record<Tone, THREE.MeshStandardMaterial>;
  keep: (geometry: THREE.BufferGeometry) => THREE.BufferGeometry;
  rootGeometry: THREE.BufferGeometry;
  branchGeometry: THREE.BufferGeometry;
  leafGeometry: THREE.BufferGeometry;
  sproutGeometry: THREE.BufferGeometry;
  knotGeometry: THREE.BufferGeometry;
  scarGeometry: THREE.BufferGeometry;
  bladeGeometry: THREE.BufferGeometry;
  UP: THREE.Vector3;
}

/** Dựng cành, lá, mắt gỗ, sẹo (và gai cho bụi); trả về chiều cao đã thu nhỏ. */
function addTree(
  group: THREE.Group,
  grown: GrownTree,
  tree: GardenTreeResponse,
  tips: ReturnType<typeof canopyTips>,
  kit: TreeKit,
): number {
  const { nodes, scale } = grown;
  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const direction = new THREE.Vector3();
  const random = seeded(hashSeed(`${tree.id}:leaves`));
  let height = 60;

  const branches = new THREE.InstancedMesh(
    kit.branchGeometry,
    kit.materials.timber,
    nodes.length - 1,
  );
  const wood = timber(nodes);
  if (wood) {
    const trunk = new THREE.Mesh(kit.keep(wood), kit.materials.timber);
    trunk.scale.setScalar(scale);
    group.add(trunk);
  }

  let twigCount = 0;
  nodes.forEach((node, i) => {
    if (i === 0) return;
    const parent = nodes[node.parent]!;
    direction.set(node.x - parent.x, node.y - parent.y, node.z - parent.z);
    const length = direction.length();
    rotation.setFromUnitVectors(kit.UP, direction.normalize());
    matrix.compose(
      new THREE.Vector3(parent.x, parent.y, parent.z),
      rotation,
      new THREE.Vector3(node.radius, length + 0.4, node.radius),
    );
    if (node.radius < timberRadius) branches.setMatrixAt(twigCount++, matrix);

    height = Math.max(height, node.y);
  });
  branches.count = twigCount;
  branches.scale.setScalar(scale);
  group.add(branches);
  if (grown.species !== "thorn-bush") {
    const roots = new THREE.Mesh(kit.rootGeometry, kit.materials.timber);
    roots.rotation.y = seeded(hashSeed(tree.id + ":roots"))() * Math.PI * 2;
    roots.scale.setScalar(nodes[1]!.radius * scale);
    group.add(roots);
  }

  // Lá nhạt đi khi cỏ đã mọc (cây bị bỏ quên), nhưng không rụng.
  const faded = tree.weeds > 0;
  const young = grown.species === "tree" && nodes.length <= 9;
  const foliage = young ? kit.sproutGeometry : kit.leafGeometry;
  const leaves = [
    new THREE.InstancedMesh(
      foliage,
      faded
        ? kit.materials.fade
        : young
          ? kit.materials.sprout
          : kit.materials.leaf,
      tips.length,
    ),
    new THREE.InstancedMesh(
      foliage,
      faded
        ? kit.materials.fade
        : young
          ? kit.materials.sprout
          : kit.materials.leaf2,
      tips.length,
    ),
  ] as const;
  const counts = [0, 0];
  const euler = new THREE.Euler();
  const leafSize = grown.species === "thorn-bush" ? 5 : 8.5;
  tips.forEach((node) => {
    const exposure = THREE.MathUtils.clamp(node.y / height, 0, 1);
    const which = random() < 0.16 + 0.63 * exposure ? 0 : 1;
    const parent = nodes[node.parent] ?? node;
    const heading = Math.atan2(node.x - parent.x, node.z - parent.z);
    euler.set(
      random() * 0.7 - 0.35,
      heading + (random() - 0.5) * 2.4,
      random() * 0.7 - 0.35,
    );
    rotation.setFromEuler(euler);
    const size =
      (leafSize + random() * 3.5) *
      (young ? 1 : 0.76 + 0.22 * exposure + 0.12 * Math.sin(heading * 3));
    matrix.compose(
      new THREE.Vector3(node.x, node.y, node.z),
      rotation,
      new THREE.Vector3(size * 1.68, size * 1.45, size * 1.68),
    );
    leaves[which].setColorAt(
      counts[which]!,
      new THREE.Color(
        faded
          ? which === 0
            ? 0xffbb57
            : 0xbb5625
          : young
            ? 0x99d641
            : 0xffffff,
      )
        .lerp(
          new THREE.Color(0xffffff),
          faded
            ? Math.min(0.97, 0.06 + 0.135 * tree.weeds + 0.28 * (1 - exposure))
            : 0,
        )
        .multiplyScalar(0.45 + 0.64 * exposure + 0.3 * random()),
    );
    leaves[which].setMatrixAt(counts[which]!, matrix);
    counts[which]! += 1;
  });
  leaves.forEach((mesh, which) => {
    mesh.count = counts[which]!;
    mesh.scale.setScalar(scale);
    group.add(mesh);
  });

  if (grown.knots.length > 0) {
    const knots = new THREE.InstancedMesh(
      kit.knotGeometry,
      kit.materials.timber,
      grown.knots.length,
    );
    grown.knots.forEach((nodeIndex, i) => {
      const node = nodes[nodeIndex]!;
      const size = node.radius * 1.25 + 2;
      matrix.compose(
        new THREE.Vector3(node.x, node.y, node.z),
        new THREE.Quaternion(),
        new THREE.Vector3(size * 1.13, size * 1.43, size * 0.94),
      );
      knots.setMatrixAt(i, matrix);
    });
    knots.scale.setScalar(scale);
    group.add(knots);
  }

  if (grown.scars.length > 0) {
    const scars = new THREE.InstancedMesh(
      kit.scarGeometry,
      kit.materials.ember,
      grown.scars.length,
    );
    grown.scars.forEach((nodeIndex, i) => {
      const node = nodes[nodeIndex]!;
      const parent = nodes[node.parent]!;
      direction
        .set(node.x - parent.x, node.y - parent.y, node.z - parent.z)
        .normalize();
      rotation.setFromUnitVectors(kit.UP, direction);
      const size = node.radius * 1.1 + 1.5;
      matrix.compose(
        new THREE.Vector3(node.x, node.y, node.z),
        rotation,
        new THREE.Vector3(size, size, size),
      );
      scars.setMatrixAt(i, matrix);
    });
    scars.scale.setScalar(scale);
    group.add(scars);
  }

  if (grown.species === "thorn-bush") {
    const thorns = new THREE.InstancedMesh(
      kit.bladeGeometry,
      kit.materials.timber,
      Math.max(1, Math.floor(nodes.length / 3)),
    );
    let count = 0;
    for (let i = 3; i < nodes.length && count < thorns.count; i += 3) {
      const node = nodes[i]!;
      euler.set(random() * 3, random() * 3, random() * 3);
      rotation.setFromEuler(euler);
      matrix.compose(
        new THREE.Vector3(node.x, node.y, node.z),
        rotation,
        new THREE.Vector3(0.7, 5, 0.7),
      );
      thorns.setMatrixAt(count, matrix);
      count += 1;
    }
    thorns.count = count;
    thorns.scale.setScalar(scale);
    group.add(thorns);
  }

  return height * scale;
}

/** Hạt mới gieo, chưa mọc: ụ đất có que tre. */
function addSeed(
  group: THREE.Group,
  materials: Record<Tone, THREE.MeshStandardMaterial>,
  moundGeometry: THREE.BufferGeometry,
  stakeGeometry: THREE.BufferGeometry,
): number {
  const mound = new THREE.Mesh(moundGeometry, materials.soil);
  mound.scale.y = 0.35;
  group.add(mound);
  const stake = new THREE.Mesh(stakeGeometry, materials.stake);
  stake.position.set(16, 30, 0);
  stake.rotation.z = -0.08;
  group.add(stake);
  return 60;
}

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
