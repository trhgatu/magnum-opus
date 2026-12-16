import * as THREE from "three";
import { expect, it } from "vitest";
import {
  constrainView,
  gardenTap,
  homePosition,
  homeTarget,
  wheelZoom,
} from "./garden-camera";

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
