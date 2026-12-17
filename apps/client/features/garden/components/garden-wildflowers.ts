import * as THREE from "three";

// Assemble a whole flowering shoot once. Every instance sways from the same root.
type Sample = (t: number, u: number) => [THREE.Vector3, THREE.Color];
function plant() {
  const points: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  function surface(
    rows: number,
    columns: number,
    sample: Sample,
    patterned = false,
  ) {
    const width = columns + 1;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= columns; j++) {
        const [p, color] = sample(i / rows, j / columns);
        const n = points.length / 3;
        points.push(p.x, p.y, p.z);
        // Zero height leaves stems, buds and pollen outside the blade/petal shader.
        uv.push(j / columns, patterned ? i / rows : 0);
        colors.push(color.r, color.g, color.b);
        if (i && j)
          indices.push(n - width - 1, n - 1, n, n - width - 1, n, n - width);
      }
  }
  // Weld the seam and use one vertex per pole. Every triangle contributes
  // to the silhouette or surface instead of collapsing at the poles.
  function shell(rings: number, sides: number, sample: Sample) {
    const start = points.length / 3;
    for (let i = 0; i <= rings + 1; i++) {
      const pole = i === 0 || i === rings + 1;
      for (let j = 0; j < (pole ? 1 : sides); j++) {
        const [p, color] = sample(i / (rings + 1), j / sides);
        points.push(p.x, p.y, p.z);
        colors.push(color.r, color.g, color.b);
        uv.push(0, 0);
      }
    }
    const top = start + 1 + rings * sides;
    for (let j = 0; j < sides; j++) {
      const next = (j + 1) % sides;
      indices.push(start, start + 1 + next, start + 1 + j);
      for (let i = 0; i < rings - 1; i++) {
        const row = start + 1 + i * sides;
        const a = row + j,
          b = row + next;
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
      indices.push(top - sides + j, top - sides + next, top);
    }
  }
  function finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  return { surface, shell, finish };
}

const turn = 2 * Math.PI;
function offset(p: THREE.Vector3, a: number, r: number, y: number, w = 0) {
  return new THREE.Vector3(
    p.x + r * Math.sin(a) + w * Math.cos(a),
    p.y + y,
    p.z + r * Math.cos(a) - w * Math.sin(a),
  );
}

// Short turf is seen in silhouette. Three tapered blades share an instance.
export function turfSpray() {
  const positions: number[] = [],
    uv: number[] = [],
    colors: number[] = [];
  for (let i = 0; i < 3; i++) {
    const a = i * 2.4;
    const x = Math.sin(a),
      z = Math.cos(a);
    positions.push(
      x - 0.52 * z,
      0,
      z + 0.52 * x,
      x + 0.52 * z,
      0,
      z - 0.52 * x,
      x * 2.3,
      0.65 + i * 0.16,
      z * 2.3,
    );
    colors.push(0.25, 0.37, 0.16, 0.36, 0.47, 0.2, 0.89 + i * 0.1, 1.13, 0.63);
    uv.push(0, 0, 1, 0, 0.5, 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Fold the blade along its midrib, twist toward the tip, shade the crowded base.
export function meadowBlade(detail: boolean, broad = false) {
  const { surface, finish } = plant();
  surface(
    detail ? 6 : 3,
    detail ? 2 : 1,
    (t, u) => {
      const edge = u * 2 - 1;
      const fold = detail ? 1 - Math.abs(edge) : 0;
      const width = broad
        ? 1.9 * Math.sin(Math.PI * t) ** 0.72 + 0.03
        : 0.67 * (1 - t ** 1.63) + 0.012;
      const twist = (broad ? 0.53 : 1.18) * t * (0.65 + 0.35 * t);
      const x = width * edge;
      const reach = broad ? 3.4 : 2.55;
      const point = new THREE.Vector3(
        x * Math.cos(twist) + 0.48 * t * t - 0.22 * Math.sin(Math.PI * t),
        t + 0.16 * Math.sin(Math.PI * t) - (broad ? 0.24 : 0.2) * t ** 4,
        reach * t * t + x * Math.sin(twist) + fold * 0.18 * width * t,
      );
      const tint = (0.34 + 0.88 * t + 0.18 * fold) * (broad ? 0.78 : 1);
      return [
        point,
        new THREE.Color(tint * (0.71 + 0.34 * t), tint, tint * 0.72),
      ];
    },
    true,
  );
  return finish();
}

export const species = [
  { petals: 12, color: 0xfff9e9, radius: 0.207, opening: 1 },
  { petals: 9, color: 0xffc331, radius: 0.185, opening: 0.78 },
  { petals: 5, color: 0xb898ff, radius: 0.159, opening: 0.63 },
] as const;

export function flowerStem(t: number) {
  return new THREE.Vector3(0.085 * t * t, t, 0.04 * Math.sin(4 * t));
}

export function floweringShoot(
  kind: (typeof species)[number],
  detail: boolean,
) {
  const { surface, shell, finish } = plant();
  const green = new THREE.Color(0x6d9636);
  const stem = flowerStem;
  const branch = (t: number) =>
    offset(stem(0.48), -1.3, 0.235 * Math.sin(1.52 * t), 0.29 * t);
  function stalk(path: (t: number) => THREE.Vector3, r: number) {
    surface(detail ? 6 : 3, detail ? 5 : 3, (t, u) => [
      offset(path(t), u * turn, r * (1 - 0.4 * t), 0),
      green.clone().multiplyScalar(0.5 + 0.6 * t),
    ]);
  }
  function dome(
    at: THREE.Vector3,
    r: number,
    h: number,
    base: number,
    tip: number,
    part: "bud" | "calyx" | "disk",
  ) {
    const calyx = part === "calyx";
    const rings = detail ? (calyx ? 3 : 5) : calyx ? 1 : 3;
    const sides = detail ? (calyx ? 10 : 12) : calyx ? 6 : 8;
    shell(rings, sides, (t, u) => [
      offset(
        at,
        u * turn,
        Math.sin(Math.PI * t) * r * (part === "bud" ? 1.18 - 0.42 * t : 1),
        -h * Math.cos(Math.PI * t),
      ),
      new THREE.Color(base).lerp(new THREE.Color(tip), t),
    ]);
  }
  stalk(stem, 0.018);
  stalk(branch, 0.012);
  for (let i = 0; i < (detail ? 5 : 3); i++) {
    const start = stem(0.13 + i * 0.125);
    surface(detail ? 4 : 2, 2, (t, u) => {
      const w = (0.03 + 0.97 * Math.sin(Math.PI * t)) * (2 * u - 1);
      return [
        offset(
          start,
          2.4 * i,
          0.22 * t,
          0.08 * t + 0.08 * Math.sin(t * Math.PI) - 0.026 * Math.abs(w),
          w * 0.056,
        ),
        green.clone().multiplyScalar(0.52 + 0.48 * t + (u === 0.5 ? 0.17 : 0)),
      ];
    });
  }
  dome(branch(1), 0.044, 0.065, 0x3b6624, kind.color, "bud");
  const center = stem(1);
  const { petals, color, radius, opening } = kind;
  for (let i = 0; i < petals; i++) {
    const a = (turn * i) / petals + 0.043 * Math.sin(i * 3.8);
    const length = radius * (1 + 0.13 * Math.cos(i * 4.7));
    surface(
      detail ? 5 : 3,
      detail ? 2 : 1,
      (row, u) => {
        // Concentrate the existing rings near the rounded petal tip.
        const t = 1 - (1 - row) ** 1.6;
        const edge = u * 2 - 1;
        const w = 0.1 + 0.26 * t + 0.77 * Math.pow(Math.sin(Math.PI * t), 0.48);
        const height =
          (1 - opening) * t +
          0.18 * Math.sin(t * 3.6) +
          0.095 * edge * edge * w +
          0.12 * Math.sin(a) * t +
          0.095 * Math.sin(i * 2.4) * t * t +
          0.09 * edge * t;
        const p = offset(
          center,
          a,
          length * (0.1 + t * 0.9 - 0.09 * t * edge * edge * w),
          length * height,
          (length * w * edge * 2.36) / petals,
        );
        return [
          p,
          new THREE.Color(color)
            .lerp(new THREE.Color(0xffab49), 0.35 * (1 - t) ** 3)
            .multiplyScalar(
              0.61 + 0.46 * t + 0.14 * w + 0.08 * Math.cos(i * 3.2),
            ),
        ];
      },
      true,
    );
  }
  dome(
    offset(center, 0, 0, -radius * 0.053),
    radius * 0.24,
    radius * 0.1,
    0x46632b,
    0x8d992b,
    "calyx",
  );
  dome(
    offset(center, 0, 0, radius * 0.115),
    radius * 0.31,
    radius * 0.143,
    0xc16912,
    0xffdc48,
    "disk",
  );
  if (detail) {
    // Small florets break up the disk in a close view.
    for (let i = 0; i < 9; i++) {
      const a = (i * turn) / 9;
      surface(2, 3, (t, u) => [
        offset(
          offset(center, a, radius * 0.19, radius * 0.19),
          turn * u,
          radius * 0.049 * (1 - 0.35 * t),
          radius * 0.095 * t,
        ),
        new THREE.Color(0xffcf45).multiplyScalar(0.7 + 0.5 * t),
      ]);
    }
  }
  return finish();
}
