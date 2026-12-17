import { grow } from "@repo/garden-sim";
import { describe, it, expect } from "vitest";
import { canopyTips, mapleSpray, rootFlare, timber } from "./garden-botany";

describe("Garden visual geometry", () => {
  it("adds smooth intermediate rings only where the limb turns", () => {
    const nodes = [
      { x: 0, y: 0, z: 0, radius: 6, parent: -1, tip: false },
      { x: 0, y: 8, z: 0, radius: 5, parent: 0, tip: false },
      { x: 0, y: 16, z: 0, radius: 4, parent: 1, tip: true },
    ];
    const straight = timber(nodes)!;
    const curved = timber([...nodes.slice(0, 2), { ...nodes[2]!, x: 7 }])!;
    const rings = (shape: typeof straight) => {
      const uv = shape.getAttribute("uv");
      return Array.from({ length: uv.count }, (_, i) => uv.getY(i)).filter(
        (_, i) => uv.getX(i) === 0,
      );
    };
    expect(rings(straight)).toHaveLength(3);
    expect(rings(curved)).toHaveLength(5);
    expect(rings(curved)[1]).toBeCloseTo(4 / 62);
    expect(rings(curved)[2]).toBeCloseTo(8 / 62);
    straight.dispose();
    curved.dispose();
  });

  it("keeps exposed root ridges attached to the trunk and buried at the edge", () => {
    const shape = rootFlare();
    const positions = shape.getAttribute("position");
    const uv = shape.getAttribute("uv");
    const exposed = [];
    for (let i = 0; i < positions.count; i++) {
      const r = Math.hypot(positions.getX(i), positions.getZ(i));
      // Keep the collar inside even the narrowest grooves of the trunk.
      if (uv.getY(i) === 1) expect(r).toBeLessThan(0.9);
      if (uv.getY(i) === 0) expect(positions.getY(i)).toBeLessThan(0);
      if (positions.getY(i) > 0) exposed.push(r);
    }
    expect(Math.max(...exposed)).toBeGreaterThan(2);
    shape.dispose();
  });
  it("keeps the simulation unchanged and generates finite bark positions", () => {
    const tree = grow(1, {
      seed: "autumn",
      species: "tree",
      weeks: Array.from({ length: 40 }, () => ({
        status: "CARED" as const,
        scarred: false,
      })),
    });
    const before = structuredClone(tree.nodes);
    const bark = timber(tree.nodes);
    expect(bark).not.toBeNull();
    expect(tree.nodes).toEqual(before);
    for (const shape of [
      bark!,

      mapleSpray(false),
      mapleSpray(true),
      rootFlare(),
    ]) {
      shape.computeBoundingSphere();
      expect(shape.boundingSphere!.radius).toBeGreaterThan(0);
      for (const attribute of Object.values(shape.attributes))
        expect(attribute.array.every(Number.isFinite)).toBe(true);
      shape.dispose();
    }
  });
  it("anchors each visible spray on a distinct branch tip cell", () => {
    const tip = { x: 8, y: 12, z: 9, radius: 0.6, parent: 0, tip: true };
    const far = { ...tip, x: 26 };
    const tips = canopyTips([
      { ...tip, tip: false },
      tip,
      { ...tip, y: 13 },
      far,
    ]);
    expect(tips).toEqual([tip, far]);
    expect(tips[0]).toBe(tip);
  });
  it("keeps lighting continuous across the trunk texture seam", () => {
    const geometry = timber([
      { x: 0, y: 0, z: 0, radius: 6, parent: -1, tip: false },
      { x: 0, y: 8, z: 0, radius: 5, parent: 0, tip: false },
      { x: 4, y: 14, z: 0, radius: 4, parent: 1, tip: true },
    ])!;
    const normal = geometry.getAttribute("normal");
    const uv = geometry.getAttribute("uv");
    let start = 0;
    for (let i = 0; i < uv.count; i++) {
      if (uv.getX(i) === 0) start = i;
      if (uv.getX(i) === 1) {
        expect(normal.getX(i)).toBe(normal.getX(start));
        expect(normal.getY(i)).toBe(normal.getY(start));
        expect(normal.getZ(i)).toBe(normal.getZ(start));
      }
    }
    geometry.dispose();
  });
  it.each([true, false])(
    "varies hue within a spray (compact %s)",
    (compact) => {
      const spray = mapleSpray(compact);
      const colors = spray.getAttribute("color");
      const uv = spray.getAttribute("uv");
      const tips = [];
      for (let i = 0; i < uv.count; i++) {
        if (uv.getY(i) === 1) tips.push(colors.getX(i) / colors.getY(i));
      }
      expect(Math.min(...tips)).toBeLessThan(1);
      expect(Math.max(...tips)).toBeGreaterThan(1);
      spray.dispose();
    },
  );
  it("uses fewer vertices for dense gardens and narrow screens", () => {
    const small = mapleSpray(true),
      full = mapleSpray(false);
    for (const spray of [small, full]) {
      const uv = spray.getAttribute("uv");
      expect(uv.count).toBe(spray.getAttribute("position").count);
      expect(uv.array.every((value) => value >= 0 && value <= 1)).toBe(true);
    }
    expect(small.getAttribute("position").count).toBeLessThan(
      full.getAttribute("position").count,
    );
    expect(timber([])).toBeNull();
    small.dispose();
    full.dispose();
  });
});
