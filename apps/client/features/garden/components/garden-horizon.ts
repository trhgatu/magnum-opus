import * as THREE from "three";

// Interpolate around a closed loop so orbiting never exposes a seam.
export function ridge(
  distant: boolean,
  compact: boolean,
  random: () => number,
) {
  const controls = Array.from({ length: 44 }, () => ({
    height: random(),
    depth: random(),
    shoulder: random(),
    fold: random(),
    stone: random(),
    slope: random(),
  }));
  const columns = controls.length * (compact ? 8 : 16),
    rows = compact ? 9 : 16;
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const valley = new THREE.Color(distant ? 0x7794a8 : 0x40635a);
  const summit = new THREE.Color(distant ? 0xe1e6ec : 0xb8b69f);
  for (let i = 0; i < columns; i++) {
    const angle = (i * Math.PI * 2) / columns;
    const t = (i * controls.length) / columns;
    const a = controls[Math.floor(t)]!,
      b = controls[(Math.floor(t) + 1) % controls.length]!;
    const u = THREE.MathUtils.smoothstep(t % 1, 0, 1);
    const sample = (k: keyof typeof a) => THREE.MathUtils.lerp(a[k], b[k], u);
    const depth = (distant ? 2820 : 2090) + sample("depth") * 190;
    const height =
      (distant ? 298 : 175) +
      sample("height") * (distant ? 316 : 186) +
      76 * Math.sin(angle * 5) +
      38 * Math.sin(angle * 11);
    for (let j = 0; j <= rows; j++) {
      const s = j / rows;
      const drift = angle + 0.045 * (s - 0.5) * Math.sin(angle * 7);
      const fold =
        0.28 * Math.cos(199 * drift + 6 * s) +
        Math.sin(49 * drift) +
        0.6 * Math.sin(93 * drift + 2 * s) +
        0.35 * Math.cos(156 * drift);
      const profile = 1 - Math.abs(2 * s - 1);
      const r =
        depth + (s - 0.5) * (950 + sample("shoulder") * 300) + fold * 25;
      const y =
        -110 +
        (height + 110) * Math.pow(profile, 1.15 + sample("slope") * 0.65) +
        profile * fold * (11 + sample("fold") * 18);
      positions.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const tint = valley
        .clone()
        .lerp(
          summit,
          THREE.MathUtils.smoothstep(y + fold * 27, 110, distant ? 660 : 440),
        );
      colors.push(
        ...tint
          .multiplyScalar(0.78 + sample("stone") * 0.3 + fold * 0.055)
          .toArray(),
      );
      if (j < rows) {
        const k = i * (rows + 1) + j,
          next = ((i + 1) % columns) * (rows + 1) + j;
        indices.push(k, next, k + 1, next, next + 1, k + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Two crossed planes share one crown texture. Distant branchlets cost no extra draws.
export function forestCrown() {
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        -0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0, 0, 0, -0.5, 0, 0, 0.5, 0,
        1, 0.5, 0, 1, -0.5,
      ],
      3,
    ),
  );
  mesh.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1],
      2,
    ),
  );
  mesh.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  mesh.computeVertexNormals();
  return mesh;
}

export function firTexture(random: () => number) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.lineCap = "round";
  function stroke(x: number, y: number, u: number, v: number, width: number) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  ctx.strokeStyle = "#75604b";
  stroke(128, 508, 128, 50, 9);
  stroke(128, 90, 128, 5, 3);
  for (let i = 0; i < 150; i++) {
    const t = 1 - i / 150,
      y = 8 + t * 437;
    const dx =
      (i % 2 ? 1 : -1) *
      (6 + 109 * Math.pow(t, 0.78)) *
      (0.44 + 0.56 * random());
    const dy = Math.min(482 - y, Math.abs(dx) * (0.17 + random() * 0.42));
    const value = Math.round(100 + random() * 74 + (1 - t) * 60);
    ctx.strokeStyle =
      "rgb(" + value + "," + Math.min(255, value + 17) + "," + value + ")";
    stroke(128, y, 128 + dx, y + dy, 3 + t * 5);
    for (let j = 1; j < 17; j++) {
      const f = j / 17,
        x = 128 + dx * f,
        h = y + dy * f;
      stroke(
        x,
        h,
        x + dx * 0.14,
        h + (random() - 0.53) * (8 + 35 * t) * (1 - f * 0.6),
        2 + random() * 4,
      );
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
