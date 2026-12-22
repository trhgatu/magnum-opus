import * as THREE from "three";

// Preserve the space under the outer branches for low viewpoints.
export function treeObstacles(
  base: THREE.Vector3,
  box: THREE.Box3,
  radius: number,
) {
  const crown = box.clone();
  crown.min.y = base.y + 0.55 * (box.max.y - base.y);
  const trunk = new THREE.Box3(
    new THREE.Vector3(base.x - radius, base.y, base.z - radius),
    new THREE.Vector3(base.x + radius, box.max.y, base.z + radius),
  );
  return [trunk, crown];
}

// Prefer a low, unobstructed stretch of path before raising the camera.
export function pathView(
  curve: THREE.Curve<THREE.Vector3>,
  trees: readonly THREE.Box3[],
) {
  let best = Infinity;
  const view = { eye: new THREE.Vector3(), center: new THREE.Vector3() };
  for (const t of [0.32, 0.42, 0.22, 0.52, 0.12, 0.62, 0.72, 0.02]) {
    const eye = curve.getPointAt(t).setY(108);
    const center = curve.getPointAt(t + 0.14).setY(34);
    const height = clearanceHeight(eye, center, trees, 5);
    if (height < best) {
      view.eye.copy(eye);
      view.center.copy(center);
      best = height;
    }
    if (height === eye.y) break;
  }
  return view;
}

// Only adjust the rendered pose. Feeding the lift back into the orbit or
// wheel destination would leave the camera elevated after passing a tree.
export function clearForeground(
  view: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  trees: readonly THREE.Box3[],
) {
  const eye = view.position;
  const height = clearanceHeight(eye, target, trees, view.near);
  if (height > eye.y) {
    eye.y = height;
    view.lookAt(target);
  }
}

function clearanceHeight(
  eye: THREE.Vector3,
  target: THREE.Vector3,
  trees: readonly THREE.Box3[],
  near: number,
) {
  const dx = target.x - eye.x,
    dz = target.z - eye.z;
  const span = Math.hypot(dx, dz);
  const reach = Math.min(0.65, 320 / Math.max(1, span));
  const clearance = near + 4;
  let height = eye.y;
  for (const { min, max } of trees) {
    const top = max.y + clearance;
    if (top <= Math.min(eye.y, target.y) || eye.y < min.y - 40) continue;
    // Keep the subject visible under its own canopy. Still protect the eye
    // when the camera crosses the bounds of the selected tree.
    const outside = Math.max(
      min.x - target.x,
      target.x - max.x,
      min.z - target.z,
      target.z - max.z,
    );
    const foreground = THREE.MathUtils.smoothstep(outside, 0, 55);
    const end = reach * foreground;
    if (top <= eye.y + (target.y - eye.y) * end && top <= eye.y) continue;
    const margin = clearance + (span * end) / 16;
    const buffer = margin + 110;
    const ex = eye.x + dx * end,
      ez = eye.z + dz * end;
    if (
      Math.max(eye.x, ex) < min.x - buffer ||
      Math.min(eye.x, ex) > max.x + buffer ||
      Math.max(eye.z, ez) < min.z - buffer ||
      Math.min(eye.z, ez) > max.z + buffer
    )
      continue;
    // Sample the near part of the sight line, padding each sample by half
    // the spacing. Blend before contact and taper off near the subject.
    for (let i = 0; i <= 8; i++) {
      const t = (end * i) / 8;
      const x = eye.x + dx * t,
        z = eye.z + dz * t;
      const gap = Math.hypot(
        Math.max(0, min.x - x, x - max.x),
        Math.max(0, min.z - z, z - max.z),
      );
      const above = THREE.MathUtils.smoothstep(
        eye.y + (target.y - eye.y) * t,
        min.y - 40,
        min.y - clearance,
      );
      const weight =
        above * (1 - THREE.MathUtils.smoothstep(gap, margin, buffer));
      // Solve for an absolute minimum eye height, independent of the last frame.
      const limit = (top - target.y * t) / (1 - t);
      height = Math.max(
        height,
        limit * weight * (1 - THREE.MathUtils.smoothstep(i, 5, 8)),
      );
      if (!end) break;
    }
  }
  return height;
}
