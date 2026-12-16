import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export const homePosition = new THREE.Vector3(-170, 530, 1260);
export const homeTarget = new THREE.Vector3(0, 98, 0);
const homeDistance = homePosition.distanceTo(homeTarget);

export function configureCamera(controls: OrbitControls) {
  controls.enableDamping = true;
  controls.dampingFactor = 0.13;
  controls.rotateSpeed = 0.68;
  controls.panSpeed = 0.85;
  controls.zoomToCursor = true;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 60;
  controls.maxDistance = 2600;
  controls.keyPanSpeed = 28;
}

// Keep the input camera at the full wheel destination so rapid scroll events
// accumulate correctly. Picking and label projection use the rendered pose.
export function wheelZoom() {
  let last: number | undefined;
  return {
    start() {
      last ??= performance.now();
    },
    stop() {
      last = undefined;
    },
    step(
      view: THREE.PerspectiveCamera,
      goal: THREE.PerspectiveCamera,
      now: number,
      reduced: boolean,
    ) {
      const ease =
        last !== undefined &&
        !reduced &&
        view.position.distanceToSquared(goal.position) > 0.04;
      const factor = ease ? 1 - Math.exp(-Math.max(1, now - last!) / 56) : 1;
      view.position.lerp(goal.position, factor);
      view.quaternion.slerp(goal.quaternion, factor);
      last = ease ? now : undefined;
      return ease;
    },
  };
}

// Lower the pivot for close inspection, preserving the viewing direction.
// Recheck after cursor zoom, which can translate the pivot after OrbitControls
// has applied its own limits.
export function constrainView(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  ground: (x: number, z: number) => number,
) {
  const eye = camera.position;
  const distance = eye.distanceTo(target);
  const radius = Math.hypot(target.x, target.z);
  const scale = radius > 780 ? 780 / radius : 1;
  const y = homeTarget.y * Math.min(1, distance / homeDistance);
  eye.x += target.x * (scale - 1);
  eye.z += target.z * (scale - 1);
  eye.y += y - target.y;
  target.set(target.x * scale, y, target.z * scale);
  const floor = ground(eye.x, eye.z) + 16;
  if (eye.y < floor) {
    eye.y = floor;
    camera.lookAt(target);
  }
}

// A second finger or any drag cancels the tap, even if it ends at the start.
export function gardenTap() {
  type Point = Pick<PointerEvent, "pointerId" | "clientX" | "clientY">;
  let start: Point | null = null;
  function move(event: Point) {
    if (
      start &&
      (event.pointerId !== start.pointerId ||
        Math.hypot(
          event.clientX - start.clientX,
          event.clientY - start.clientY,
        ) > 5)
    )
      start = null;
  }
  return {
    down(event: Point & Pick<PointerEvent, "isPrimary" | "button">) {
      start = event.isPrimary && event.button === 0 ? event : null;
    },
    move,
    cancel() {
      start = null;
    },
    up(event: Point) {
      move(event);
      const tap = start !== null;
      start = null;
      return tap;
    },
  };
}
