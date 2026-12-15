import { grow } from "@repo/garden-sim";
import { describe, it, expect } from "vitest";
import {
  curvedBlade,
  firTier,
  mapleSpray,
  rootFlare,
  timber,
} from "./garden-botany";

describe("Garden visual geometry", () => {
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
      curvedBlade(),
      firTier(),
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
  it("uses fewer vertices for dense gardens and narrow screens", () => {
    const small = mapleSpray(true),
      full = mapleSpray(false);
    expect(small.getAttribute("position").count).toBeLessThan(
      full.getAttribute("position").count,
    );
    expect(timber([])).toBeNull();
    small.dispose();
    full.dispose();
  });
});
