import * as THREE from "three";
import { pathView } from "./garden-clearance";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export const homePosition = new THREE.Vector3(-170, 530, 1260);
export const homeTarget = new THREE.Vector3(0, 98, 0);
const homeDistance = homePosition.distanceTo(homeTarget);

// Ease into one revolution every two minutes. Bound the angular step when
// a slow frame would otherwise skip past a viewpoint.
export function scenicOrbit() {
  let elapsed = 0;
  const axis = new THREE.Vector3(0, 1, 0);
  return (eye: THREE.Vector3, pivot: THREE.Vector3, delta: number) => {
    const step = THREE.MathUtils.clamp(delta, 0, 100);
    const speed = THREE.MathUtils.smoothstep(elapsed + step / 2, 0, 1200);
    elapsed += step;
    if (step)
      eye
        .sub(pivot)
        .applyAxisAngle(axis, (-Math.PI * step * speed) / 60000)
        .add(pivot);
  };
}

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
  pivotHeight?: number,
) {
  const eye = camera.position;
  const distance = eye.distanceTo(target);
  const radius = Math.hypot(target.x, target.z);
  const scale = radius > 780 ? 780 / radius : 1;
  const y = pivotHeight ?? homeTarget.y * Math.min(1, distance / homeDistance);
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

export function scenicViews(
  curve: THREE.Curve<THREE.Vector3>,
  pond: { x: number; z: number; radius: number } | null,
  canopy?: THREE.Vector3,
  obstacles: readonly THREE.Box3[] = [],
  treeVolumes: readonly THREE.Box3[] = [],
) {
  const views = new Map<
    string,
    { eye: THREE.Vector3; center: THREE.Vector3 }
  >();
  views.set("Từ trên cao", {
    eye: new THREE.Vector3(-130, 1750, 660),
    center: homeTarget.clone(),
  });
  if (pond) {
    const center = new THREE.Vector3(pond.x, 10, pond.z);
    // Test the centre and both sides of the water, starting on the outer
    // bank. Only score once when the landscape is built.
    const eye = new THREE.Vector3();
    const ray = new THREE.Ray();
    const hit = new THREE.Vector3();
    const point = new THREE.Vector3();
    let best = Infinity;
    for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const angle = (pond.z < 0 ? Math.PI : 0) + (turn * Math.PI) / 4;
      const x = Math.sin(angle),
        z = Math.cos(angle);
      ray.origin
        .set(1.64 * x, 0.86, 1.64 * z)
        .multiplyScalar(pond.radius)
        .add(center);
      let score = 0;
      for (const side of [0, -0.55, 0.55]) {
        point
          .set(z, 0, -x)
          .multiplyScalar(side * pond.radius)
          .add(center);
        ray.direction.subVectors(point, ray.origin).normalize();
        const limit = point.distanceToSquared(ray.origin);
        if (
          obstacles.some(
            (box) =>
              box.containsPoint(ray.origin) ||
              (ray.intersectBox(box, hit) &&
                hit.distanceToSquared(ray.origin) < limit),
          )
        )
          score += side === 0 ? 3 : 1;
      }
      if (score < best) {
        best = score;
        eye.copy(ray.origin);
      }
      if (!score) break;
    }
    views.set("Ven hồ", { eye, center });
  }
  if (canopy) {
    const center = canopy.clone().setY(46);
    const eye = curve
      .getSpacedPoints(74)
      .reduce((best, p) =>
        p.distanceToSquared(center) < best.distanceToSquared(center) ? p : best,
      );
    views.set("Dưới tán cây", { eye: eye.setY(65), center });
  }
  views.set("Dọc lối đi", pathView(curve, treeVolumes));
  return views;
}

export function viewFlight(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  view: { eye: THREE.Vector3; center: THREE.Vector3 },
  start: number,
  duration = 1600,
) {
  const initial = new THREE.Spherical().setFromVector3(
    camera.position.clone().sub(target),
  );
  const end = new THREE.Spherical().setFromVector3(
    view.eye.clone().sub(view.center),
  );
  const turn = end.theta - initial.theta;
  end.theta = initial.theta + Math.atan2(Math.sin(turn), Math.cos(turn));
  return cameraFlight(
    camera,
    target,
    view.center,
    initial,
    end,
    start,
    duration,
  );
}

// Run on the existing scene clock so hidden tabs and pauses freeze the tour.
export function cameraTour(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  views: ReturnType<typeof scenicViews>,
) {
  const route = [
    ...views.values(),
    { eye: camera.position.clone(), center: target.clone() },
  ];
  const travel = 3200;
  const stop = travel + 4200;
  let index = 0;
  let time = 0;
  let fly = viewFlight(camera, target, route[0]!, 0, travel);
  return (delta: number) => {
    if (index === route.length) return true;
    time += THREE.MathUtils.clamp(delta, 0, 250);
    if (time >= stop) {
      time -= stop;
      fly = viewFlight(camera, target, route[++index]!, 0, travel);
    }
    if (fly(time, false) && index === route.length - 1) {
      index++;
      return true;
    }
    return false;
  };
}

export function focusFlight(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  bounds: THREE.Box3,
  group: boolean,
  start: number,
  obstacles: readonly THREE.Box3[] = [],
) {
  const from = camera.position.clone();
  const pivot = target.clone();
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const halfAngle = Math.atan(
    Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
      Math.min(1, camera.aspect),
  );
  const distance = THREE.MathUtils.clamp(
    (1.18 * sphere.radius) / Math.sin(halfAngle),
    60,
    2600,
  );
  const initial = new THREE.Spherical().setFromVector3(from.sub(pivot));
  const pitch = Math.atan(group ? 0.95 : 0.42);
  const end = new THREE.Spherical(distance, Math.PI / 2 - pitch, initial.theta);

  // Score only on selection. Prefer the current heading when visibility ties.
  const ray = new THREE.Ray();
  const hit = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const samples = [0, -0.25, 0.25].map((fraction) => {
    const point = sphere.center.clone();
    point.y += fraction * (bounds.max.y - bounds.min.y);
    return point;
  });
  let best = Infinity;
  for (const turn of [0, 30, -30, 60, -60, 90, -90]) {
    for (const rise of [0, 24]) {
      const phi = Math.PI / 2 - pitch - THREE.MathUtils.degToRad(rise);
      const theta = initial.theta + THREE.MathUtils.degToRad(turn);
      let score = Math.abs(turn) + rise * 1.5;
      if (score >= best) continue;
      eye.setFromSphericalCoords(distance, phi, theta).add(sphere.center);
      for (const [i, point] of samples.entries()) {
        ray.origin.copy(eye);
        ray.direction.subVectors(point, eye).normalize();
        const limit = point.distanceToSquared(eye);
        if (
          obstacles.some(
            (box) =>
              box.containsPoint(eye) ||
              (ray.intersectBox(box, hit) &&
                hit.distanceToSquared(eye) < limit),
          )
        ) {
          score += i === 0 ? 1000 : 200;
        }
      }
      if (score < best) {
        best = score;
        end.set(distance, phi, theta);
      }
    }
  }

  return cameraFlight(camera, target, sphere.center, initial, end, start, 760);
}

function cameraFlight(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  center: THREE.Vector3,
  initial: THREE.Spherical,
  end: THREE.Spherical,
  start: number,
  duration: number,
) {
  const pivot = target.clone();
  // Orbit the moving pivot so a turn never cuts through the subject.
  const lift = Math.min(0.18, pivot.distanceTo(center) / 2000);
  return (now: number, reduced: boolean) => {
    const t = reduced
      ? 1
      : THREE.MathUtils.smootherstep(now - start, 0, duration);
    target.lerpVectors(pivot, center, t);
    const phi =
      THREE.MathUtils.lerp(initial.phi, end.phi, t) - lift * 4 * t * (1 - t);
    camera.position
      .setFromSphericalCoords(
        THREE.MathUtils.lerp(initial.radius, end.radius, t),
        Math.max(0, phi),
        THREE.MathUtils.lerp(initial.theta, end.theta, t),
      )
      .add(target);
    return t === 1;
  };
}
