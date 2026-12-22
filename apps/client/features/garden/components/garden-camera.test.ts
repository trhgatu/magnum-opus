import * as THREE from "three";
import { expect, it } from "vitest";
import {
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

it.each([false, true])(
  "visits available viewpoints once and returns to the original pose (full garden %s)",
  (full) => {
    const camera = new THREE.PerspectiveCamera();
    const pivot = new THREE.Vector3(10, 30, 40);
    camera.position.set(220, 180, 400);
    const start = camera.position.clone(),
      center = pivot.clone();
    const path = new THREE.LineCurve3(
      new THREE.Vector3(-600, 0, 0),
      new THREE.Vector3(600, 0, 0),
    );
    const views = scenicViews(
      path,
      full ? { x: 350, z: 140, radius: 170 } : null,
      full ? new THREE.Vector3(0, 0, 120) : undefined,
    );
    const step = cameraTour(camera, pivot, views);
    for (const view of views.values()) {
      for (let i = 0; i < 32; i++) expect(step(100)).toBe(false);
      expect(camera.position.distanceTo(view.eye)).toBeLessThan(0.001);
      expect(pivot.distanceTo(view.center)).toBeLessThan(0.001);
      for (let i = 0; i < 42; i++) expect(step(100)).toBe(false);
    }
    for (let i = 0; i < 31; i++) expect(step(100)).toBe(false);
    expect(step(100)).toBe(true);
    expect(step(100)).toBe(true);
    expect(camera.position.distanceTo(start)).toBeLessThan(0.001);
    expect(pivot.distanceTo(center)).toBeLessThan(0.001);
  },
);

it("freezes the tour during pauses and bounds a stalled frame", () => {
  const camera = new THREE.PerspectiveCamera();
  camera.position.copy(homePosition);
  const step = cameraTour(
    camera,
    homeTarget.clone(),
    new Map([
      ["view", { eye: new THREE.Vector3(0, 1800, 550), center: homeTarget }],
    ]),
  );
  step(9000);
  const eye = camera.position.clone();
  expect(eye.distanceTo(homePosition)).toBeLessThan(15);
  expect(step(0)).toBe(false);
  expect(camera.position).toEqual(eye);
});

it("offers only available landmarks and uses the real pond and tree positions", () => {
  const path = new THREE.LineCurve3(
    new THREE.Vector3(-600, 0, 0),
    new THREE.Vector3(600, 0, 0),
  );
  expect(scenicViews(path, null).size).toBe(2);
  const tree = new THREE.Vector3(50, 0, 120);
  const views = scenicViews(path, { x: -375, z: -183, radius: 165 }, tree);
  expect(views.size).toBe(4);
  expect(views.get("Ven hồ")!.center.toArray()).toEqual([-375, 10, -183]);
  expect(views.get("Dưới tán cây")!.center.toArray()).toEqual([50, 46, 120]);
  expect(tree.y).toBe(0);
  const camera = new THREE.PerspectiveCamera();
  const pivot = homeTarget.clone();
  camera.position.copy(homePosition);
  for (const view of views.values()) {
    const start = camera.position.clone();
    const flight = viewFlight(camera, pivot, view, 100);
    expect(flight(100, false)).toBe(false);
    expect(camera.position.distanceTo(start)).toBeLessThan(0.001);
    expect(flight(900, false)).toBe(false);
    expect(camera.position.distanceTo(pivot)).toBeGreaterThan(60);
    expect(flight(1700, false)).toBe(true);
    expect(camera.position.distanceTo(view.eye)).toBeLessThan(0.001);
    expect(pivot.distanceTo(view.center)).toBeLessThan(0.001);
  }
  const top = views.get("Từ trên cao")!;
  expect(viewFlight(camera, pivot, top, 2000)(2000, true)).toBe(true);
  expect(camera.position.distanceTo(top.eye)).toBeLessThan(0.001);
});

it("changes banks when a tree blocks the view of the pond", () => {
  const path = new THREE.LineCurve3(homeTarget, homePosition);
  const pond = { x: 0, z: 100, radius: 150 };
  const tree = new THREE.Box3(
    new THREE.Vector3(-50, 0, 250),
    new THREE.Vector3(50, 180, 380),
  );
  const view = scenicViews(path, pond, undefined, [tree]).get("Ven hồ")!;
  expect(Math.abs(view.eye.x)).toBeGreaterThan(100);
  expect(tree.containsPoint(view.eye)).toBe(false);
});

it("orbits an offset selection at the same speed on compact and desktop screens", () => {
  const pivot = new THREE.Vector3(160, 52, -80);
  const run = (fps: number) => {
    const eye = homePosition.clone();
    const step = scenicOrbit();
    for (let i = 0; i < fps * 30.6; i++) step(eye, pivot, 1000 / fps);
    expect(eye.y).toBeCloseTo(homePosition.y);
    expect(eye.distanceTo(pivot)).toBeCloseTo(homePosition.distanceTo(pivot));
    expect(eye.x).toBeCloseTo(pivot.x - (homePosition.z - pivot.z));
    return eye;
  };
  expect(run(30).distanceTo(run(60))).toBeLessThan(0.001);
  expect(pivot.toArray()).toEqual([160, 52, -80]);
});

it("eases in, holds while paused and bounds jumps on slow frames", () => {
  const step = scenicOrbit(),
    eye = homePosition.clone();
  step(eye, homeTarget, 100);
  const start = eye.distanceTo(homePosition);
  for (let i = 0; i < 12; i++) step(eye, homeTarget, 100);
  const before = eye.clone();
  step(eye, homeTarget, 0);
  expect(eye).toEqual(before);
  step(eye, homeTarget, 5000);
  expect(eye.distanceTo(before)).toBeGreaterThan(start);
  expect(eye.distanceTo(before)).toBeLessThan(7);
});

it("preserves the overview and lowers the pivot to inspect ground cover", () => {
  const camera = new THREE.PerspectiveCamera();
  camera.position.copy(homePosition);
  const target = homeTarget.clone();
  constrainView(camera, target, () => 0);
  expect(camera.position).toEqual(homePosition);
  expect(target).toEqual(homeTarget);
  camera.position.set(0, 128, 50);
  constrainView(camera, target, () => 0);
  expect(target.y).toBeLessThan(5);
  expect(camera.position.distanceTo(target)).toBeCloseTo(Math.hypot(30, 50));
});

it("limits off-center zoom and clears hills at the corrected position", () => {
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(1200, 20, 0);
  const target = new THREE.Vector3(1000, 0, 0);
  constrainView(camera, target, (x) => (x > 900 ? 115 : 0));
  expect(target.x).toBeCloseTo(780);
  expect(camera.position.x).toBeCloseTo(980);
  expect(camera.position.y).toBeGreaterThan(115);
  expect(
    camera
      .getWorldDirection(new THREE.Vector3())
      .dot(target.sub(camera.position).normalize()),
  ).toBeCloseTo(1);
});

it("finishes zoom without a permanent animation loop and honors reduced motion", () => {
  const view = new THREE.PerspectiveCamera(),
    goal = view.clone();
  const zoom = wheelZoom();
  goal.position.z = 100;
  zoom.start();
  const start = performance.now();
  expect(zoom.step(view, goal, start + 16, false)).toBe(true);
  expect(view.position.z).toBeGreaterThan(0);
  expect(view.position.z).toBeLessThan(100);
  for (let frame = 2; frame <= 30; frame++)
    zoom.step(view, goal, start + 16 * frame, false);
  expect(zoom.step(view, goal, start + 500, false)).toBe(false);
  expect(view.position.z).toBe(100);
  zoom.start();
  goal.position.z = 42;
  expect(zoom.step(view, goal, start + 516, true)).toBe(false);
  expect(view.position.z).toBe(42);
});

it("only picks on a single primary tap, never a drag, pinch or cancellation", () => {
  const tap = gardenTap();
  const point = {
    clientX: 30,
    clientY: 40,
    pointerId: 1,
    isPrimary: true,
    button: 0,
  };
  tap.down(point);
  expect(tap.up(point)).toBe(true);
  tap.down(point);
  tap.move({ ...point, clientX: 50 });
  expect(tap.up(point)).toBe(false);
  tap.down(point);
  tap.down({ ...point, isPrimary: false, pointerId: 2 });
  expect(tap.up(point)).toBe(false);
  tap.down({ ...point, button: 2 });
  expect(tap.up(point)).toBe(false);
  tap.down(point);
  tap.cancel();
  expect(tap.up(point)).toBe(false);
});

it.each([0.5, 2])(
  "frames a routine at aspect %s and stops at its center",
  (aspect) => {
    const camera = new THREE.PerspectiveCamera(38, aspect, 5, 9000);
    camera.position.copy(homePosition);
    const target = homeTarget.clone();
    const box = new THREE.Box3(
      new THREE.Vector3(-100, 0, 0),
      new THREE.Vector3(140, 120, 90),
    );
    const step = focusFlight(camera, target, box, true, 100);
    expect(step(480, false)).toBe(false);
    expect(target.x).toBeCloseTo(10);
    expect(step(860, false)).toBe(true);
    constrainView(camera, target, () => 0, target.y);
    expect(target.toArray()).toEqual([20, 60, 45]);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    for (const x of [-100, 140])
      for (const y of [0, 120])
        for (const z of [0, 90]) {
          const p = new THREE.Vector3(x, y, z).project(camera);
          expect(
            Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)),
          ).toBeLessThan(1);
        }
  },
);
it("snaps to a tree with reduced motion", () => {
  const camera = new THREE.PerspectiveCamera();
  camera.position.copy(homePosition);
  const target = homeTarget.clone();
  expect(
    focusFlight(
      camera,
      target,
      new THREE.Box3().expandByPoint(new THREE.Vector3()).expandByScalar(20),
      false,
      0,
    )(0, true),
  ).toBe(true);
  expect(target.length()).toBe(0);
});

it("turns around a foreground tree without crossing the pivot", () => {
  const camera = new THREE.PerspectiveCamera(38, 1, 5, 9000);
  camera.position.set(0, 70, 300);
  const target = new THREE.Vector3();
  const box = new THREE.Box3().expandByPoint(target).expandByScalar(30);
  const tree = new THREE.Box3(
    new THREE.Vector3(-18, -20, 65),
    new THREE.Vector3(18, 180, 90),
  );
  const step = focusFlight(camera, target, box, false, 0, [tree]);
  for (let now = 0; now <= 760; now += 38) {
    step(now, false);
    expect(camera.position.distanceTo(target)).toBeGreaterThan(180);
  }
  expect(Math.abs(camera.position.x)).toBeGreaterThan(50);
  const sight = new THREE.Ray(
    camera.position,
    target.clone().sub(camera.position).normalize(),
  );
  expect(sight.intersectsBox(tree)).toBe(false);
});

it("keeps the heading when obstacles are beyond the camera and supports retargeting", () => {
  const camera = new THREE.PerspectiveCamera(38, 1, 5, 9000);
  camera.position.set(0, 70, 300);
  const target = new THREE.Vector3();
  const box = new THREE.Box3()
    .expandByPoint(new THREE.Vector3(100, 40, 10))
    .expandByScalar(20);
  const far = new THREE.Box3(
    new THREE.Vector3(-200, 0, 250),
    new THREE.Vector3(200, 200, 300),
  );
  focusFlight(camera, target, box, false, 0, [far])(380, false);
  expect(camera.position.x).toBeCloseTo(target.x);
  const before = camera.position.clone();
  const next = focusFlight(camera, target, box, false, 380, [far]);
  next(380, false);
  expect(camera.position.distanceTo(before)).toBeLessThan(1e-8);
  next(381, true);
  expect(camera.position.x).toBeCloseTo(100);
});
