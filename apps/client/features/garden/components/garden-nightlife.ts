import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Ecosystem } from "./garden-ecosystem";

type Keep = <T extends { dispose: () => void }>(item: T) => T;

// Leave enough clearance for both orbits, even at their widest point.
export function mothSites(
  lamps: THREE.Vector3[],
  blooms: THREE.Vector3[],
  compact: boolean,
) {
  const sites: THREE.Vector3[] = [];
  for (const point of [...lamps, ...blooms]) {
    if (
      Math.hypot(point.x, point.z) > 850 ||
      sites.some((p) => Math.hypot(p.x - point.x, p.z - point.z) < 165)
    )
      continue;
    sites.push(point);
    if (sites.length === (compact ? 2 : 4)) break;
  }
  return sites;
}

export function mothFlight(
  site: THREE.Vector3,
  seconds: number,
  index: number,
  actor: THREE.Object3D,
) {
  const t = seconds * (1.17 + 0.09 * index) + index * 2.4;
  const radius = 42 + 10 * Math.sin(1.7 * t);
  const radialSpeed = 17 * Math.cos(1.7 * t);
  const x = Math.cos(t),
    z = Math.sin(t);
  actor.position.set(
    site.x + radius * x,
    site.y + 17 + 12 * Math.sin(t * 2.3),
    site.z + radius * z,
  );
  actor.rotation.set(
    -0.2 * Math.cos(t * 2.3),
    Math.atan2(radialSpeed * x - radius * z, radialSpeed * z + radius * x),
    0.28 + 0.14 * Math.sin(t),
    "YXZ",
  );
  return 0.3 + 0.72 * Math.sin(46 * t + 0.4 * Math.sin(t * 4));
}

function mothBody() {
  const parts = [
    new THREE.SphereGeometry(1, 10, 8).scale(1.45, 1.32, 5),
    new THREE.SphereGeometry(1.28, 8, 6).translate(0, 0.24, 3.95),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      new THREE.SphereGeometry(1, 6, 4)
        .scale(0.12, 0.14, 2.25)
        .rotateX(-0.28)
        .rotateY(side * 0.47)
        .translate(side * 1.42, 0.95, 6.1),
    );
  }
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

function mothWing() {
  const g = new THREE.PlaneGeometry(1, 1, 16, 10);
  const p = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  const colors: number[] = [];
  const tint = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i),
      u = 2 * uv.getY(i) - 1;
    const width = 0.6 + 4.6 * Math.sin(t * Math.PI) ** 0.72;
    p.setXYZ(i, 11 * t, 0, width * u - 4 * t * t);
    const spot = (t - 0.69) ** 2 + (u * 0.43) ** 2;
    tint.setHex(
      spot < 0.004
        ? 0xffe8aa
        : spot < 0.014
          ? 0x56382c
          : t > 0.87 || Math.abs(u) > 0.85
            ? 0xad7146
            : 0xffefc8,
    );
    tint.multiplyScalar(0.91 + 0.09 * Math.cos(15 * t + u * 2));
    colors.push(tint.r, tint.g, tint.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

export function nightMoths(
  scene: THREE.Scene,
  keep: Keep,
  sites: THREE.Vector3[],
  view?: THREE.Frustum,
) {
  if (!sites.length) return;
  const body = new THREE.InstancedMesh(
    keep(mothBody()),
    keep(new THREE.MeshStandardMaterial({ color: 0x9f764b })),
    sites.length,
  );
  const wings = new THREE.InstancedMesh(
    keep(mothWing()),
    keep(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        emissive: 0x281d10,
      }),
    ),
    sites.length * 2,
  );
  body.name = "garden-moth-bodies";
  wings.name = "garden-moth-wings";
  for (const mesh of [body, wings]) {
    mesh.visible = false;
    mesh.layers.set(1);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  const actor = new THREE.Object3D(),
    joint = new THREE.Object3D();
  const bounds = new THREE.Sphere(actor.position, 15);
  let time = 0,
    previous = 0;
  return (elapsed: number, dark: boolean, activity: Ecosystem) => {
    const delta = elapsed - previous;
    previous = elapsed;
    if (delta < 0) time = 0;
    body.visible = wings.visible = dark && activity.mothScale > 0;
    if (!body.visible) return;
    time += Math.max(0, delta) * activity.moth * 0.001;
    body.count = 0;
    sites.forEach((site, i) => {
      const stroke = mothFlight(site, time, i, actor);
      if (view && !view.intersectsSphere(bounds)) return;
      const slot = body.count++;
      actor.scale.setScalar(activity.mothScale);
      actor.updateMatrix();
      body.setMatrixAt(slot, actor.matrix);
      for (let k = 0; k < 2; k++) {
        const side = k ? 1 : -1;
        joint.rotation.z = side * stroke;
        // Turn around Z rather than mirroring the instance's winding.
        joint.scale.set(side, side, 1);
        joint.updateMatrix();
        wings.setMatrixAt(slot * 2 + k, joint.matrix.premultiply(actor.matrix));
      }
    });
    wings.count = 2 * body.count;
    if (body.count)
      body.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true;
  };
}
