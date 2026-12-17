import { expect, it } from "vitest";
import * as THREE from "three";
import { ecosystem, wildlifeClock } from "./garden-ecosystem";
import { weatherAt } from "./garden-weather";
import { wildlife } from "./garden-wildlife";

const clear = weatherAt("clear", 0);

it("favours spring pollinators and summer pond activity", () => {
  const spring = ecosystem("spring", clear);
  const summer = ecosystem("summer", clear);
  const winter = ecosystem("winter", clear);
  expect(spring.bee).toBeGreaterThan(summer.bee);
  expect(spring.dragonfly).toBeLessThan(summer.dragonfly);
  expect(winter.firefly).toBeLessThan(summer.firefly);
  expect(winter.koi).toBeGreaterThan(0);
  expect(winter.koi).toBeLessThan(summer.koi);
  expect(ecosystem("summer", clear, true).koi).toBeLessThan(summer.koi);
});

it("lets moths fly through lighter showers but shelters them in sustained rain", () => {
  const shower = ecosystem(
    "summer",
    { rain: 0.5, cloud: 0.7, mist: 0.2 },
    true,
  );
  expect(shower.mothScale).toBeGreaterThan(shower.butterflyScale);
  expect(shower.moth).toBeLessThan(ecosystem("summer", clear, true).moth);
  expect(ecosystem("summer", weatherAt("rain", 0), true).mothScale).toBe(0);
});

it("changes pace without moving on a paused frame and resets for reduced motion", () => {
  const clock = wildlifeClock();
  expect(clock(4000, 1)).toBe(4000);
  expect(clock(4000, 0.4)).toBe(4000);
  expect(clock(4500, 0.4)).toBe(4200);
  expect(clock(0, 0.4)).toBe(0);
});

it("thins autumn visitors and restores both wings per insect without rebuilding", () => {
  const scene = new THREE.Scene();
  const resources = new Set<{ dispose: () => void }>();
  const flowers = [-600, -300, 0, 300, 600].flatMap((x) =>
    [0, 104, 146].map((z) => new THREE.Vector3(x, 20, z)),
  );
  const update = wildlife(
    scene,
    (item) => {
      resources.add(item);
      return item;
    },
    flowers,
    [],
    null,
    false,
  );
  const meshes = scene.children as THREE.InstancedMesh[];
  update(0, false);
  const counts = meshes.map((m) => m.count);
  expect(counts).toHaveLength(4);
  update(100, false, ecosystem("autumn", clear));
  for (const i of [0, 2]) {
    expect(meshes[i]!.count).toBeLessThan(counts[i]!);
    expect(meshes[i + 1]!.count).toBe(2 * meshes[i]!.count);
  }
  update(200, false, ecosystem("spring", clear));
  expect(meshes.map((m) => m.count)).toEqual(counts);
  for (const mesh of meshes) mesh.dispose();
  for (const item of resources) item.dispose();
});
