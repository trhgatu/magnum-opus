import * as THREE from "three";
import { expect, it } from "vitest";
import { clearForeground, treeObstacles, pathView } from "./garden-clearance";

it("moves along the path when a tree blocks its default viewpoint", () => {
  const path = new THREE.LineCurve3(
    new THREE.Vector3(-320, 0, 0),
    new THREE.Vector3(680, 0, 0),
  );
  const { eye, center } = pathView(path, [tree]);
  expect(eye.y).toBe(108);
  expect(eye.x).toBeGreaterThan(90);
  expect(center.x).toBeGreaterThan(eye.x);
});
import { viewFlight } from "./garden-camera";

const tree = new THREE.Box3(
  new THREE.Vector3(-25, 0, -25),
  new THREE.Vector3(25, 150, 25),
);

it("allows low views under the outer canopy while clearing the trunk and crown", () => {
  const box = new THREE.Box3(
    new THREE.Vector3(-115, 0, -115),
    new THREE.Vector3(115, 230, 115),
  );
  const volumes = treeObstacles(new THREE.Vector3(), box, 10);
  const eye = camera(0, 110);
  const target = new THREE.Vector3(0, 46, 0);
  clearForeground(eye, target, volumes);
  expect(eye.position.y).toBe(70);
  eye.position.y = 170;
  clearForeground(eye, target, volumes);
  expect(eye.position.y).toBeGreaterThan(box.max.y);
  eye.position.set(0, 50, 5);
  clearForeground(eye, target, volumes);
  expect(eye.position.y).toBeGreaterThan(box.max.y);
  expect(box.min.y).toBe(0);
});
function camera(x: number, z: number) {
  const view = new THREE.PerspectiveCamera(38, 1, 5);
  view.position.set(x, 70, z);
  return view;
}

it("clears the foreground without changing the subject or compounding the lift", () => {
  const view = camera(0, 100);
  const target = new THREE.Vector3(0, 35, -240);
  clearForeground(view, target, [tree]);
  const ray = new THREE.Ray(
    view.position,
    view.getWorldDirection(new THREE.Vector3()),
  );
  expect(ray.intersectsBox(tree)).toBe(false);
  const height = view.position.y;
  expect(height).toBeGreaterThan(tree.max.y);
  clearForeground(view, target, [tree]);
  expect(view.position.y).toBeCloseTo(height);
  expect(target.toArray()).toEqual([0, 35, -240]);
});

it("keeps the intended angle for a tree at the pivot or behind the eye", () => {
  const view = camera(0, 120);
  clearForeground(view, new THREE.Vector3(0, 45, 0), [tree]);
  expect(view.position.y).toBe(70);
  clearForeground(view, new THREE.Vector3(0, 45, 400), [tree]);
  expect(view.position.y).toBe(70);
});

it("passes over a trunk during a flight and returns to the requested height", () => {
  const goal = camera(-200, 0);
  const target = new THREE.Vector3(-200, 45, -110);
  const end = {
    eye: new THREE.Vector3(200, 70, 0),
    center: new THREE.Vector3(200, 45, -110),
  };
  const fly = viewFlight(goal, target, end, 0);
  const view = goal.clone();
  let previous = 70;
  for (let t = 0; t <= 1600; t += 10) {
    fly(t, false);
    view.position.copy(goal.position);
    clearForeground(view, target, [tree]);
    expect(tree.distanceToPoint(view.position)).toBeGreaterThanOrEqual(
      view.near,
    );
    expect(Math.abs(view.position.y - previous)).toBeLessThan(14);
    previous = view.position.y;
  }
  expect(view.position.distanceTo(end.eye)).toBeLessThan(0.001);
});
