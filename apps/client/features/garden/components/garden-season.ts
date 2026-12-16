import * as THREE from "three";

export const seasonLabels = {
  spring: "Xuân",
  summer: "Hạ",
  autumn: "Thu",
  winter: "Đông",
};
export type Season = keyof typeof seasonLabels;
export type SeasonChoice = "calendar" | Season;

// One cupped blossom per existing tip. Share the leaf material and instance
// transforms so changing seasons doesn't allocate a mesh per tree.
export function blossomSpray(petals: 1 | 5 = 5) {
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const outline = [
    [0, 0],
    [-0.26, 0.24],
    [-0.45, 0.62],
    [-0.38, 0.88],
    [-0.15, 1],
    [0, 0.91],
    [0.15, 1],
    [0.38, 0.88],
    [0.45, 0.62],
    [0.26, 0.24],
  ] as const;
  for (let i = 0; i < petals; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const start = positions.length / 3;
    const vertex = (x: number, t: number) => {
      const z = t * (1.18 + 0.13 * Math.sin(i * 4));
      const y = 0.34 * t * t + 0.36 * Math.abs(x) + 0.15 * t * Math.cos(angle);
      positions.push(
        x * Math.cos(angle) + z * Math.sin(angle),
        y,
        z * Math.cos(angle) - x * Math.sin(angle),
      );
      uv.push(0.5 + x, t);
      colors.push(1, 0.46 + 0.54 * t, 0.28 + 0.72 * t);
    };
    vertex(0, 0.51);
    outline.forEach(([x, t], j) => {
      vertex(x, t);
      indices.push(
        start,
        start + j + 1,
        start + ((j + 1) % outline.length) + 1,
      );
    });
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

// Garden dates are already calendar days in the owner's timezone.
export function gardenSeason(day: string, choice: SeasonChoice): Season {
  if (choice !== "calendar") return choice;
  const month = Number(day.slice(5, 7));
  if (month < 3 || month === 12) return "winter";
  if (month < 6) return "spring";
  return month < 9 ? "summer" : "autumn";
}

const colors = {
  spring: {
    leaf: 0xffced9,
    leaf2: 0xec7796,
    ground: 0xe3ffcb,
    blades: 0xabda61,
    shrub: 0xd9ffc5,
    flowers: 0xffdbef,
    mount2: 0x558069,
  },
  summer: {
    leaf: 0x9cce46,
    leaf2: 0x358142,
    ground: 0xc1eda8,
    blades: 0x71b447,
    shrub: 0xbbe5a1,
    flowers: 0xfffce0,
    mount2: 0x315a4d,
  },
  winter: {
    leaf: 0xcddde6,
    leaf2: 0x73979c,
    ground: 0xb4c9cc,
    blades: 0xb8c6ad,
    shrub: 0xbdd9e4,
    flowers: 0xb9c7cb,
    mount2: 0x587686,
  },
};
type SeasonalMaterials = Record<
  keyof typeof colors.spring,
  THREE.MeshStandardMaterial
>;

// Apply over the freshly restored day/night palette. Leave the faded Habit
// material, weeds, memory lanterns and selection rings independent of season.
export function applySeason(
  materials: SeasonalMaterials,
  season: Season,
  dark: boolean,
) {
  const autumn = season === "autumn";
  for (const leaf of [materials.leaf, materials.leaf2]) {
    leaf.emissive.set(
      autumn
        ? 0x4f1c06
        : season === "spring"
          ? 0x522335
          : season === "summer"
            ? 0x18350b
            : 0x24384a,
    );
    leaf.emissiveIntensity = autumn ? 0.46 : 0.27;
  }
  if (autumn) return;
  const palette = colors[season];
  for (const key of Object.keys(palette) as (keyof SeasonalMaterials)[]) {
    const tint = materials[key].color.set(palette[key]);
    if (dark) tint.multiply(new THREE.Color(0x98b5cc));
  }
}

// Use existing soil texture and vertex variation to keep patches of earth
// visible through frost. No new textures or render passes.
export function frostLayer(ground: THREE.MeshStandardMaterial) {
  const strength = { value: 0 };
  const previous = ground.onBeforeCompile;
  ground.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.gardenFrost = strength;
    shader.fragmentShader =
      "uniform float gardenFrost;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      #if defined(USE_MAP) && defined(USE_COLOR)
      float snow=smoothstep(.09,.67,sampledDiffuseColor.g+.16*vColor.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.75,.93),gardenFrost*snow);
      #endif`,
      );
  };
  return strength;
}
